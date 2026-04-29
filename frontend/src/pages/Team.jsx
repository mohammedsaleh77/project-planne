import { useEffect, useState } from 'react';
import { Users, Search, UserPlus, CheckCircle, Crown, Clock, Building2, Shield } from 'lucide-react';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import InviteModal from '../components/InviteModal';
import TeamMemberCard from '../components/TeamMemberCard';

export default function Team() {
  const { t, dir } = useLanguage();
  const { activeWorkspace } = useAuth();
  const [team, setTeam] = useState([]);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      // If we have an active workspace, fetch its members directly
      if (activeWorkspace?.id) {
        const [wsData, invites] = await Promise.all([
          api.getWorkspace(activeWorkspace.id),
          api.getPendingInvites()
        ]);
        setTeam(wsData?.members_list || []);
        setPendingInvites(invites || []);
      } else {
        // Fallback to general team members
        const [members, invites] = await Promise.all([
          api.getTeamMembers(),
          api.getPendingInvites()
        ]);
        setTeam(members || []);
        setPendingInvites(invites || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeWorkspace?.id]);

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
    owners: team.filter(m => m.role === 'owner').length,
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
          <div className={`flex items-center gap-2 mb-1 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <Building2 size={16} className="text-indigo-500" />
            <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">
              {activeWorkspace?.name || t('allWorkspaces')}
            </span>
          </div>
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
            <p className="text-xs font-black text-slate-400 uppercase">{t('admins') || 'Owners'}</p>
            <Crown size={16} className="text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2">{stats.owners}</p>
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

      {/* Pending Invites section */}
      {pendingInvites.length > 0 && (
        <div className="bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl p-5 border border-white/30 dark:border-slate-700/50">
          <div className={`flex items-center gap-2 mb-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <Clock size={18} className="text-orange-500" />
            <h3 className="font-black text-slate-800 dark:text-white">{t('pendingInvites')}</h3>
            <span className="bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 text-xs font-bold px-2 py-0.5 rounded-full">
              {pendingInvites.length}
            </span>
          </div>
          <div className="space-y-2">
            {pendingInvites.map(invite => (
              <div key={invite.id} className={`flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <div className={`flex items-center gap-3 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold">
                    {invite.email?.charAt(0).toUpperCase()}
                  </div>
                  <div className={dir === 'rtl' ? 'text-right' : ''}>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{invite.email}</p>
                    <p className="text-xs text-slate-500">{invite.project_name || activeWorkspace?.name}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-orange-500 bg-orange-50 dark:bg-orange-500/10 px-2 py-1 rounded-lg">
                  {t('pending') || 'Pending'}
                </span>
              </div>
            ))}
          </div>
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
