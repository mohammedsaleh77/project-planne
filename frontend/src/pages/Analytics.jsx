import { useEffect, useState } from 'react';
import { Activity, Layers, Target, TrendingUp, BarChart3, PieChart as PieChartIcon, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import StatCard from '../components/StatCard';
import DonutChart from '../components/charts/DonutChart';
import PriorityBarChart from '../components/charts/BarChart';

export default function Analytics() {
  const { t, dir } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getWorkspaceAnalytics()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mb-5"
        >
          <Activity size={48} className="text-primary-500" />
        </motion.div>
        <p className="animate-pulse font-bold tracking-widest text-sm uppercase text-slate-400">{t('loading')}</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-8"
      dir={dir}
    >
      {/* Header */}
      <div className={`${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
        <h1 className="text-3xl font-black bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          {t('workspaceInsights')}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">{t('realTimeMetrics')}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard label="overallProgress" value={`${data?.overallProgress ?? 0}%`} icon={TrendingUp} color="primary" trend="+5.2%" />
        <StatCard label="totalActiveTasks" value={data?.totalTasks ?? 0} icon={Layers} color="purple" />
        <StatCard label="closedProjects" value={data?.completedProjects ?? 0} icon={Target} color="green" />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Status Distribution Chart */}
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl p-6 rounded-3xl border border-white/30 dark:border-slate-700/50 shadow-xl transition-all duration-300"
        >
          <div className={`flex items-center gap-3 mb-6 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className="p-2 bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-xl">
              <PieChartIcon size={20} />
            </div>
            <h2 className="font-black text-slate-800 dark:text-white">{t('statusDistribution')}</h2>
          </div>
          <div className="h-[300px] w-full">
            <DonutChart data={data?.taskStatusDist || []} />
          </div>
        </motion.div>

        {/* Priority Analytics Chart */}
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl p-6 rounded-3xl border border-white/30 dark:border-slate-700/50 shadow-xl transition-all duration-300"
        >
          <div className={`flex items-center gap-3 mb-6 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className="p-2 bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
              <BarChart3 size={20} />
            </div>
            <h2 className="font-black text-slate-800 dark:text-white">{t('priorityAnalytics')}</h2>
          </div>
          <div className="h-[300px] w-full">
            <PriorityBarChart data={data?.taskPriorityDist || []} />
          </div>
        </motion.div>
      </div>

      {/* AI Insights Banner */}
      <motion.div 
        whileHover={{ scale: 1.01 }}
        className="relative overflow-hidden rounded-3xl p-8 text-white shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        }}
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl" />
        
        <div className={`relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 ${dir === 'rtl' ? 'md:flex-row-reverse' : ''}`}>
          <div className={`flex items-center gap-5 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
              <Zap className="text-primary-400" size={32} />
            </div>
            <div className={`${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
              <h3 className="text-xl font-black">{t('performanceOptimization')}</h3>
              <p className="text-slate-300 text-sm mt-1">{t('performanceDesc')}</p>
            </div>
          </div>
          <button className="bg-primary-600 hover:bg-primary-500 text-white px-8 py-3 rounded-2xl font-bold text-sm transition-all hover:scale-105 whitespace-nowrap shadow-lg shadow-primary-500/25">
            {t('viewReports')} →
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}