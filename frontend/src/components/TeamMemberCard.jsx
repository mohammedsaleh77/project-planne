import { useState } from 'react';
import { Mail, MoreVertical, Crown, Shield, User, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../api/client';

const ROLE_STYLES = {
  admin: { bg: 'from-amber-500 to-amber-600', label: 'Admin', icon: Crown },
  manager: { bg: 'from-blue-500 to-blue-600', label: 'Manager', icon: Shield },
  member: { bg: 'from-emerald-500 to-emerald-600', label: 'Member', icon: User }
};

export default function TeamMemberCard({ member, onRemove, onRoleChange }) {
  const { t, dir } = useLanguage();
  const [showMenu, setShowMenu] = useState(false);
  const [changingRole, setChangingRole] = useState(false);
  
  const RoleIcon = ROLE_STYLES[member.role]?.icon || User;
  const roleStyle = ROLE_STYLES[member.role] || ROLE_STYLES.member;

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const handleChangeRole = async (newRole) => {
    setChangingRole(true);
    try {
      await api.updateMemberRole(member.id, newRole);
      onRoleChange?.();
    } catch (err) {
      console.error(err);
    } finally {
      setChangingRole(false);
      setShowMenu(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      className="group relative bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-2xl border border-white/30 dark:border-slate-700/50 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
    >
      {/* Role Badge */}
      <div className={`absolute top-3 ${dir === 'rtl' ? 'right-3' : 'left-3'} z-10`}>
        <div className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider bg-gradient-to-r ${roleStyle.bg} text-white shadow-sm flex items-center gap-1`}>
          <RoleIcon size={10} />
          {t(member.role)}
        </div>
      </div>

      {/* Menu Button */}
      <button
        onClick={() => setShowMenu(!showMenu)}
        className={`absolute top-3 ${dir === 'rtl' ? 'left-3' : 'right-3'} z-10 p-1.5 rounded-lg bg-white/80 dark:bg-slate-800/80 opacity-0 group-hover:opacity-100 transition-all hover:bg-slate-100 dark:hover:bg-slate-700`}
      >
        <MoreVertical size={14} className="text-slate-500" />
      </button>

      {/* Menu Dropdown */}
      {showMenu && (
        <div className={`absolute top-10 ${dir === 'rtl' ? 'left-3' : 'right-3'} z-20 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-1 min-w-[140px]`}>
          {member.role !== 'admin' && (
            <>
              <button
                onClick={() => handleChangeRole('manager')}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
              >
                <Shield size={12} /> {t('makeManager')}
              </button>
              <button
                onClick={() => handleChangeRole('member')}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
              >
                <User size={12} /> {t('makeMember')}
              </button>
            </>
          )}
          <button
            onClick={() => onRemove()}
            className="w-full px-4 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2"
          >
            <Trash2 size={12} /> {t('remove')}
          </button>
        </div>
      )}

      {/* Content */}
      <div className="p-5 pt-12 text-center">
        {/* Avatar */}
        <div className="relative inline-block">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-2xl font-black shadow-lg mx-auto">
            {member.avatar ? (
              <img src={member.avatar} alt={member.name} className="w-full h-full rounded-2xl object-cover" />
            ) : (
              getInitials(member.name)
            )}
          </div>
          {member.status === 'active' && (
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800" />
          )}
        </div>

        {/* Name and Email */}
        <h3 className="text-lg font-black text-slate-900 dark:text-white mt-4">{member.name}</h3>
        <div className={`flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400 mt-1 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          <Mail size={12} />
          <span className="text-xs truncate max-w-[180px]">{member.email}</span>
        </div>

        {/* Stats */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-around">
          <div className="text-center">
            <p className="text-xl font-black text-slate-900 dark:text-white">{member.taskCount || 0}</p>
            <p className="text-[9px] font-bold text-slate-400 uppercase">{t('tasks')}</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">{member.completedTasks || 0}</p>
            <p className="text-[9px] font-bold text-slate-400 uppercase">{t('completed')}</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-black text-primary-600">{member.projectsCount || 0}</p>
            <p className="text-[9px] font-bold text-slate-400 uppercase">{t('projects')}</p>
          </div>
        </div>

        {/* Join Date */}
        {member.joined_date && (
          <p className="text-[9px] text-slate-400 mt-3">
            {t('joined')} {new Date(member.joined_date).toLocaleDateString()}
          </p>
        )}
      </div>
    </motion.div>
  );
}