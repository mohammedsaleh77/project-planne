import { useEffect, useState } from 'react';
import { FolderKanban, Clock, CheckCircle, AlertCircle, Sparkles, TrendingUp, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import StatCard from '../components/StatCard';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { t, dir } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const d = await api.getDashboard();
      setData(d);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    load();
    const handler = () => load();
    window.addEventListener('project-created', handler);
    return () => window.removeEventListener('project-created', handler);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="loader-fancy animate-spin" />
        <p className="mt-4 text-slate-400 text-sm font-medium">{t('loading')}</p>
      </div>
    );
  }

  const stats = [
    { label: 'projects_count', value: data?.activeProjects || 0, icon: FolderKanban, color: 'blue', trend: '+12%' },
    { label: 'pendingTasks', value: data?.pendingTasks || 0, icon: Clock, color: 'orange', trend: '+5%' },
    { label: 'completedTasks', value: data?.completedTasks || 0, icon: CheckCircle, color: 'green', trend: '+23%' },
    { label: 'needsAttention', value: data?.overdueTasks || 0, icon: AlertCircle, color: 'red', trend: '-8%' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-8"
      dir={dir}
    >
      {/* Header Section */}
      <div className={`${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
        <h1 className="text-3xl font-black bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          {t('dashboard')}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
          {t('welcomeBack')} 👋 {t('yourProjectsSummary')}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <StatCard
            key={idx}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
            trend={stat.trend}
          />
        ))}
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity - Glass Card */}
        <div className="lg:col-span-2 bg-white/80 dark:bg-[#1e293b]/60 backdrop-blur-xl rounded-3xl p-6 border border-white/30 dark:border-slate-700/50 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-black dark:text-white">{t('recentActivity')}</h3>
            <TrendingUp size={20} className="text-primary-500" />
          </div>
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <Target size={32} className="text-slate-300 dark:text-slate-600" />
            </div>
            <p className="text-slate-400 text-sm italic">{t('noRecentActivity')}</p>
          </div>
        </div>
        
        {/* AI Planning Card - Gradient Glass */}
        <motion.div 
          whileHover={{ scale: 1.02, y: -5 }}
          className="relative overflow-hidden rounded-3xl p-8 text-white shadow-xl cursor-pointer group"
          style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #d946ef 100%)',
          }}
          onClick={() => navigate('/ai-planner')}
        >
          {/* Animated background elements */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-400/30 rounded-full blur-3xl animate-pulse delay-1000" />
          
          <div className="relative z-10">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-5 backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
              <Sparkles size={28} className="text-white" />
            </div>
            <h3 className="text-2xl font-black mb-3">{t('smartPlanning')}</h3>
            <p className="text-white/80 text-sm mb-8 leading-relaxed">{t('smartPlanningDesc')}</p>
            <button className="bg-white/20 backdrop-blur-sm text-white px-8 py-3 rounded-xl font-bold text-sm hover:bg-white/30 transition-all hover:scale-105">
              {t('startPlanning')} →
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}