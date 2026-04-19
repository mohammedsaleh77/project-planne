import { useEffect, useState } from 'react';
import { Users, Search, UserPlus, CheckCircle, Crown, Clock } from 'lucide-react';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import InviteModal from '../components/InviteModal';
import TeamMemberCard from '../components/TeamMemberCard';

export default function Team() {
  const { t, dir } = useLanguage();
  const [team, setTeam] = useState([]);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [members, invites] = await Promise.all([
        api.getTeamMembers(),
        api.getPendingInvites()
      ]);
      setTeam(members || []);
      setPendingInvites(invites || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRemoveMember = async (memberId) => {
    if (window.confirm(t('confirmRemove'))) {
      try {
        await api.removeTeamMember(memberId);
        await loadData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filteredMembers = team.filter(member => 
    member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: team.length,
    active: team.filter(m => m.status === 'active').length,
    admins: team.filter(m => m.role === 'admin').length,
    pending: pendingInvites.length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="loader-fancy animate-spin" />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-8"
      dir={dir}
    >
      {/* Header */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 ${dir === 'rtl' ? 'md:flex-row-reverse' : ''}`}>
        <div className={`${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
          <h1 className="text-3xl font-black bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            {t('team')}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">{t('teamDescription')}</p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-primary-600 to-primary-500 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-primary-500/25 hover:shadow-xl transition-all"
        >
          <UserPlus size={18} />
          {t('inviteMember')}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl p-4 border border-white/30 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <p className="text-xs font-black text-slate-400 uppercase">{t('totalMembers')}</p>
            <Users size={16} className="text-primary-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">{stats.total}</p>
        </div>
        
        <div className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl p-4 border border-white/30 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <p className="text-xs font-black text-slate-400 uppercase">{t('activeMembers')}</p>
            <CheckCircle size={16} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2">{stats.active}</p>
        </div>
        
        <div className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl p-4 border border-white/30 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <p className="text-xs font-black text-slate-400 uppercase">{t('admins')}</p>
            <Crown size={16} className="text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2">{stats.admins}</p>
        </div>
        
        <div className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl p-4 border border-white/30 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <p className="text-xs font-black text-slate-400 uppercase">{t('pendingInvites')}</p>
            <Clock size={16} className="text-orange-500" />
          </div>
          <p className="text-2xl font-black text-orange-600 dark:text-orange-400 mt-2">{stats.pending}</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className={`absolute ${dir === 'rtl' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-slate-400`} size={18} />
        <input 
          type="text"
          placeholder={t('searchMembers')}
          className={`w-full ${dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl border border-white/30 dark:border-slate-700/50 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none dark:text-white`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Team Members Grid */}
      {filteredMembers.length === 0 ? (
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
          {filteredMembers.map((member) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              onRemove={() => handleRemoveMember(member.id)}
              onRoleChange={loadData}
            />
          ))}
        </div>
      )}

      {/* Invite Modal */}
      {showInviteModal && (
        <InviteModal
          onClose={() => setShowInviteModal(false)}
          onSuccess={() => {
            setShowInviteModal(false);
            loadData();
          }}
        />
      )}
    </motion.div>
  );
}