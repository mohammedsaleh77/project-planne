import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Calendar, Users, Target, UserPlus } from 'lucide-react';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import KanbanBoard from '../components/KanbanBoard';
import Modal from '../components/Modal';
import InviteModal from '../components/InviteModal';
import TeamMemberCard from '../components/TeamMemberCard';
import { motion } from 'framer-motion';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, dir } = useLanguage();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' or 'team'

  const load = async () => {
    try {
      const [proj, taskList, membersList] = await Promise.all([
        api.getProject(id),
        api.getTasks(id),
        api.getProjectMembers(id)
      ]);
      setProject(proj);
      setTasks(taskList);
      setMembers(membersList || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleDelete = async () => {
    if (!window.confirm(`Delete project "${project?.name}"? This cannot be undone.`)) return;
    try {
      await api.deleteProject(id);
      navigate('/projects');
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (window.confirm(t('confirmRemove'))) {
      try {
        await api.removeProjectMember(id, memberId);
        await load();
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="loader-fancy animate-spin" />
      </div>
    );
  }
  
  if (!project) return (
    <div className="text-center py-20 text-slate-400">{t('loading')}</div>
  );

  const progress = project.progress ?? 0;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-6"
      dir={dir}
    >
      {/* Header */}
      <div className={`flex flex-wrap items-start justify-between gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
        <div className={`flex items-start gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <button
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            onClick={() => navigate('/projects')}
          >
            <ArrowLeft size={20} className="text-slate-500" />
          </button>
          
          <div>
            <div className={`flex items-center gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-lg"
                style={{ backgroundColor: project.color || '#6366f1' }}
              >
                {project.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">{project.name}</h1>
                {project.description && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">{project.description}</p>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            className="flex items-center gap-2 bg-gradient-to-r from-primary-600 to-primary-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-primary-500/25 hover:scale-105 transition-all"
            onClick={() => setShowModal(true)}
          >
            <Plus size={16} />
            {t('newTask')}
          </button>
          <button
            className="p-2.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
            onClick={handleDelete}
            title={t('delete')}
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
            activeTab === 'tasks'
              ? 'bg-primary-500 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {t('tasks')} ({tasks.length})
        </button>
        <button
          onClick={() => setActiveTab('team')}
          className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
            activeTab === 'team'
              ? 'bg-primary-500 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {t('team')} ({members.length})
        </button>
      </div>

      {/* Project Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl rounded-2xl p-4 border border-white/30 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-400 uppercase">{t('completionRate')}</span>
            <Target size={16} className="text-primary-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">{progress}%</p>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600" style={{ width: `${progress}%` }} />
          </div>
        </div>
        
        <div className="bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl rounded-2xl p-4 border border-white/30 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-400 uppercase">{t('totalTasks')}</span>
            <Target size={16} className="text-purple-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">{tasks.length}</p>
        </div>
        
        <div className="bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl rounded-2xl p-4 border border-white/30 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-400 uppercase">Status</span>
            <Calendar size={16} className="text-emerald-500" />
          </div>
          <p className="text-lg font-black text-slate-900 dark:text-white mt-2">{project.status || 'Active'}</p>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'tasks' ? (
        <KanbanBoard projectId={id} tasks={tasks} onRefresh={load} />
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">{t('teamMembers')}</h3>
            <button
              onClick={() => setShowInviteModal(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-primary-600 to-primary-500 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all"
            >
              <UserPlus size={16} />
              {t('inviteMember')}
            </button>
          </div>
          
          {members.length === 0 ? (
            <div className="text-center py-16 bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-3xl border border-white/30 dark:border-slate-700/50">
              <Users size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">{t('noMembersFound')}</p>
              <button
                onClick={() => setShowInviteModal(true)}
                className="mt-4 text-primary-600 font-bold text-sm hover:underline"
              >
                {t('inviteFirstMember')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {members.map((member) => (
                <TeamMemberCard
                  key={member.id}
                  member={member}
                  onRemove={() => handleRemoveMember(member.id)}
                  onRoleChange={load}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showModal && (
        <Modal
          type="task"
          projectId={id}
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); load(); }}
        />
      )}
      
      {showInviteModal && (
        <InviteModal
          projectId={id}
          onClose={() => setShowInviteModal(false)}
          onSuccess={() => {
            setShowInviteModal(false);
            load();
          }}
        />
      )}
    </motion.div>
  );
}