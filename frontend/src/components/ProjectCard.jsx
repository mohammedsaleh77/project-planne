import { useNavigate } from 'react-router-dom';
import { Clock, Calendar, ChevronLeft, ChevronRight, Layout, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
  Completed: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
  Paused: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
  Overdue: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
};

export default function ProjectCard({ project, viewMode = 'grid' }) {
  const navigate = useNavigate();
  const { t, dir } = useLanguage();
  const progress = project.progress ?? 0;
  
  const ChevronIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  if (viewMode === 'list') {
    return (
      <motion.div
        whileHover={{ x: dir === 'rtl' ? -5 : 5 }}
        className="group bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl rounded-2xl border border-white/30 dark:border-slate-700/50 shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer p-4 flex items-center justify-between"
        onClick={() => navigate(`/projects/${project.id}`)}
      >
        <div className="flex items-center gap-4 flex-1">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
            style={{ background: `linear-gradient(135deg, ${project.color || '#6366f1'}, ${project.color ? project.color + 'dd' : '#4f46e5'})` }}
          >
            <Layout size={18} />
          </div>
          <div className="flex-1">
            <h3 className="font-black text-slate-900 dark:text-white">{project.name}</h3>
            <div className="flex items-center gap-4 mt-1">
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${STATUS_STYLES[project.status] || STATUS_STYLES.Active}`}>
                {project.status || t('active')}
              </span>
              <span className="text-[10px] text-slate-400">{progress}% {t('completionRate')}</span>
            </div>
          </div>
        </div>
        <ChevronIcon size={18} className="text-slate-400 group-hover:text-primary-500 transition-colors" />
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -8 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl p-6 rounded-3xl border border-white/30 dark:border-slate-700/50 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer"
      onClick={() => navigate(`/projects/${project.id}`)}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transform group-hover:rotate-6 transition-transform duration-300"
          style={{ 
            background: `linear-gradient(135deg, ${project.color || '#6366f1'}, ${project.color ? project.color + 'dd' : '#4f46e5'})`,
            boxShadow: `0 10px 20px -5px ${project.color || '#6366f1'}80`
          }}
        >
          <Layout size={26} />
        </div>
        
        <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border backdrop-blur-sm ${STATUS_STYLES[project.status] || STATUS_STYLES.Active}`}>
          {project.status || 'Active'}
        </span>
      </div>

      {/* Content */}
      <div className="mt-4">
        <h3 className="font-black text-slate-900 dark:text-white text-xl leading-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
          {project.name}
        </h3>
        {project.description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
        )}
      </div>

      {/* Progress Section */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('completionRate')}</span>
          <span className="text-xs font-black text-primary-600 dark:text-primary-400">{progress}%</span>
        </div>
        
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{ backgroundColor: project.color || '#6366f1' }}
          />
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Clock size={12} />
            <span className="text-xs font-medium">{Math.ceil(Math.random() * 10)} {t('daysRemaining')}</span>
          </div>
          
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-primary-50 dark:group-hover:bg-primary-500/10 group-hover:text-primary-600 transition-all">
            <ChevronIcon size={16} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}