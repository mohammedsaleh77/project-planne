import { useState, useEffect } from 'react';
import { Building2, Users, Edit3, Trash2, Save, X, Crown, Shield, UserMinus, LogOut, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../api/client';
import { motion, AnimatePresence } from 'framer-motion';

export default function WorkspaceSettings() {
  const { activeWorkspace, workspaces, switchWorkspace, fetchWorkspaces } = useAuth();
  const { t, dir } = useLanguage();

  const [wsData, setWsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [removingMemberId, setRemovingMemberId] = useState(null);
  const [updatingRoleId, setUpdatingRoleId] = useState(null);

  const loadWorkspace = async () => {
    if (!activeWorkspace?.id) return;
    try {
      setLoading(true);
      const data = await api.getWorkspace(activeWorkspace.id);
      setWsData(data);
      setEditName(data.name);
      setEditDesc(data.description || '');
    } catch (err) {
      setError('Failed to load workspace data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [activeWorkspace?.id]);

  const handleSave = async () => {
    if (!editName.trim()) return;
    setSaving(true);
    setError('');
    try {
      await api.updateWorkspace(activeWorkspace.id, { name: editName.trim(), description: editDesc.trim() });
      setSuccessMsg(t('changesSaved') || 'Changes saved successfully!');
      setEditMode(false);
      await fetchWorkspaces();
      await loadWorkspace();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleteInput !== wsData?.name) return;
    try {
      await api.deleteWorkspace(activeWorkspace.id);
      const remaining = workspaces.filter(w => w.id !== activeWorkspace.id);
      if (remaining.length > 0) {
        switchWorkspace(remaining[0]);
      } else {
        switchWorkspace(null);
      }
      await fetchWorkspaces();
      window.location.href = '/dashboard';
    } catch (err) {
      setError(err.message || 'Failed to delete workspace.');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm(t('confirmRemoveMember') || 'Remove this member from the workspace?')) return;
    setRemovingMemberId(memberId);
    setError('');
    try {
      await api.removeTeamMember(memberId);
      setSuccessMsg(t('changesSaved') || 'Member removed successfully!');
      await loadWorkspace();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to remove member.');
    } finally {
      setRemovingMemberId(null);
    }
  };

  const handleRoleChange = async (memberId, newRole) => {
    setUpdatingRoleId(memberId);
    setError('');
    try {
      await api.updateMemberRole(memberId, newRole, activeWorkspace.id);
      setSuccessMsg(t('changesSaved') || 'Role updated!');
      await loadWorkspace();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update role.');
    } finally {
      setUpdatingRoleId(null);
    }
  };


  const roleColor = (role) => {
    if (role === 'owner') return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10';
    if (role === 'admin') return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10';
    return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50';
  };

  const roleIcon = (role) => {
    if (role === 'owner') return <Crown size={12} />;
    if (role === 'admin') return <Shield size={12} />;
    return <Users size={12} />;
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6 max-w-3xl"
      dir={dir}
    >
      {/* Page Title */}
      <div className={dir === 'rtl' ? 'text-right' : 'text-left'}>
        <div className={`flex items-center gap-2 mb-1 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <Building2 size={18} className="text-indigo-500" />
          <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">
            {t('workspace') || 'Workspace'}
          </span>
        </div>
        <h1 className="text-3xl font-black bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          {t('workspaceSettings') || 'Workspace Settings'}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          {t('workspaceSettingsDesc') || 'Manage your workspace name, members, and access.'}
        </p>
      </div>

      {/* Success / Error Banners */}
      <AnimatePresence>
        {successMsg && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-sm font-medium">
            {successMsg}
          </motion.div>
        )}
        {error && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 rounded-xl text-sm font-medium">
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Workspace Info Card */}
      <div className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl p-6 border border-white/30 dark:border-slate-700/50">
        <div className={`flex items-center justify-between mb-5 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <h2 className="font-black text-slate-800 dark:text-white text-lg">
            {t('generalInfo') || 'General Information'}
          </h2>
          {!editMode && (
            <button onClick={() => setEditMode(true)}
              className="flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              <Edit3 size={14} />
              {t('edit') || 'Edit'}
            </button>
          )}
        </div>

        {editMode ? (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider">
                {t('workspaceName') || 'Workspace Name'}
              </label>
              <input
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="w-full mt-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder={t('workspaceName') || 'Workspace name'}
              />
            </div>
            <div>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider">
                {t('description') || 'Description'}
              </label>
              <textarea
                value={editDesc}
                onChange={e => setEditDesc(e.target.value)}
                rows={3}
                className="w-full mt-1.5 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                placeholder={t('description') || 'Optional description'}
              />
            </div>
            <div className={`flex gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <button onClick={handleSave} disabled={saving || !editName.trim()}
                className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl disabled:opacity-50 transition-all">
                <Save size={14} />
                {saving ? '...' : (t('save') || 'Save')}
              </button>
              <button onClick={() => { setEditMode(false); setEditName(wsData?.name); setEditDesc(wsData?.description || ''); }}
                className="flex items-center gap-2 px-5 py-2 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all">
                <X size={14} />
                {t('cancel') || 'Cancel'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className={`flex items-center gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-black shadow-lg">
                {wsData?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className={dir === 'rtl' ? 'text-right' : ''}>
                <p className="text-xl font-black text-slate-900 dark:text-white">{wsData?.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {wsData?.description || (t('noDescription') || 'No description provided')}
                </p>
              </div>
            </div>
            <div className={`flex gap-6 pt-2 border-t border-slate-100 dark:border-slate-700/50 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <div className={dir === 'rtl' ? 'text-right' : ''}>
                <p className="text-xs font-black text-slate-400 uppercase">{t('members') || 'Members'}</p>
                <p className="text-lg font-black text-slate-900 dark:text-white">{wsData?.members_count || 0}</p>
              </div>
              <div className={dir === 'rtl' ? 'text-right' : ''}>
                <p className="text-xs font-black text-slate-400 uppercase">{t('projects') || 'Projects'}</p>
                <p className="text-lg font-black text-slate-900 dark:text-white">{wsData?.projects_count || 0}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Members List */}
      <div className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl p-6 border border-white/30 dark:border-slate-700/50">
        <div className={`flex items-center justify-between mb-5 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <h2 className="font-black text-slate-800 dark:text-white text-lg">
            {t('members') || 'Members'}
            <span className="ml-2 text-sm font-bold text-slate-400">({wsData?.members_list?.length || 0})</span>
          </h2>
        </div>
        <div className="space-y-2">
          {(wsData?.members_list || []).map(member => (
            <div key={member.id}
              className={`flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <div className={`flex items-center gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                {member.avatar ? (
                  <img src={member.avatar} alt={member.name}
                    className="w-9 h-9 rounded-xl object-cover" />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                    {member.name?.charAt(0)?.toUpperCase()}
                  </div>
                )}
                <div className={dir === 'rtl' ? 'text-right' : ''}>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{member.name}</p>
                  <p className="text-xs text-slate-500">{member.email}</p>
                </div>
              </div>
              <div className={`flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                {member.role !== 'owner' ? (
                  <select
                    value={member.role}
                    disabled={updatingRoleId === member.id}
                    onChange={e => handleRoleChange(member.id, e.target.value)}
                    className="text-xs font-bold px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer disabled:opacity-50"
                  >
                    <option value="admin">admin</option>
                    <option value="member">member</option>
                  </select>
                ) : (
                  <span className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg ${roleColor(member.role)}`}>
                    {roleIcon(member.role)}
                    {member.role}
                  </span>
                )}
                {member.role !== 'owner' && (
                  <button
                    onClick={() => handleRemoveMember(member.id)}
                    disabled={removingMemberId === member.id}
                    title={t('removeMember') || 'Remove Member'}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all disabled:opacity-40"
                  >
                    <UserMinus size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl p-6 border border-red-200 dark:border-red-500/20">
        <h2 className={`font-black text-red-600 dark:text-red-400 text-lg mb-4 ${dir === 'rtl' ? 'text-right' : ''}`}>
          {t('dangerZone') || 'Danger Zone'}
        </h2>
        <div className={`flex items-center justify-between ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <div className={dir === 'rtl' ? 'text-right' : ''}>
            <p className="font-bold text-slate-800 dark:text-white text-sm">
              {t('deleteWorkspace') || 'Delete this workspace'}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('deleteWorkspaceDesc') || 'This action cannot be undone. All projects and data will be permanently deleted.'}
            </p>
          </div>
          <button onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm font-bold rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-all border border-red-200 dark:border-red-500/20">
            <Trash2 size={14} />
            {t('delete') || 'Delete'}
          </button>
        </div>
      </div>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
              onClick={e => e.stopPropagation()}
              dir={dir}
            >
              <div className={`flex items-center gap-3 mb-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <div className="w-10 h-10 bg-red-100 dark:bg-red-500/20 rounded-xl flex items-center justify-center">
                  <Trash2 size={18} className="text-red-600 dark:text-red-400" />
                </div>
                <h3 className="font-black text-slate-900 dark:text-white">
                  {t('confirmDeleteWorkspace') || 'Delete Workspace'}
                </h3>
              </div>
              <p className={`text-sm text-slate-600 dark:text-slate-400 mb-4 ${dir === 'rtl' ? 'text-right' : ''}`}>
                {t('typeWorkspaceName') || 'Type the workspace name to confirm:'}
                <strong className="text-slate-900 dark:text-white ml-1">"{wsData?.name}"</strong>
              </p>
              <input
                value={deleteInput}
                onChange={e => setDeleteInput(e.target.value)}
                placeholder={wsData?.name}
                className="w-full px-4 py-2.5 mb-4 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-sm font-medium dark:text-white outline-none focus:ring-2 focus:ring-red-500"
              />
              <div className={`flex gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <button
                  onClick={handleDelete}
                  disabled={deleteInput !== wsData?.name}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl disabled:opacity-40 transition-all"
                >
                  {t('deleteWorkspace') || 'Delete Workspace'}
                </button>
                <button
                  onClick={() => { setShowDeleteConfirm(false); setDeleteInput(''); }}
                  className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
                >
                  {t('cancel') || 'Cancel'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
