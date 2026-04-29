import { useEffect, useState } from 'react';
import { 
  FolderKanban, Clock, CheckCircle, AlertCircle, 
  Sparkles, TrendingUp, ArrowRight, BrainCircuit, 
  ShieldAlert, User, Timer, CheckCircle2, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import StatCard from '../components/StatCard';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { t, dir } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Dynamic Greeting
  const hour = new Date().getHours();
  let greetingKey = 'goodMorning';
  if (hour >= 12 && hour < 17) greetingKey = 'goodAfternoon';
  else if (hour >= 17) greetingKey = 'goodEvening';

  // Fallback translations for new elements
  const fallbacks = {
    goodMorning: dir === 'rtl' ? 'صباح الخير' : 'Good Morning',
    goodAfternoon: dir === 'rtl' ? 'مساء الخير' : 'Good Afternoon',
    goodEvening: dir === 'rtl' ? 'مساء الخير' : 'Good Evening',
    dashboardSubtitle: dir === 'rtl' ? 'إليك نظرة استباقية لمشاريعك وفريقك اليوم.' : 'Here is a proactive look at your projects and team today.',
    predictiveAlerts: dir === 'rtl' ? 'تنبيهات استباقية' : 'Predictive Alerts',
    overdueWarning: dir === 'rtl' ? 'انتبه! هناك مهام تجاوزت وقتها المحدد وقد تؤثر على تسليم المشروع.' : 'Warning! Some tasks are overdue and might impact project delivery.',
    onTrackMessage: dir === 'rtl' ? 'كل شيء يسير حسب الخطة، لا توجد مهام متأخرة.' : 'Everything is on track, no overdue tasks.',
    smartSuggestions: dir === 'rtl' ? 'اقتراحات ذكية' : 'Smart Suggestions',
    aiTip: dir === 'rtl' ? 'يبدو أن "محمد" لديه حمل عمل زائد. نقترح إعادة توجيه بعض مهامه إلى "أحمد" لتسريع الإنجاز.' : 'It seems "Mohamed" is overloaded. Consider reassigning some tasks to "Ahmed" to speed up delivery.',
    teamActivity: dir === 'rtl' ? 'نبض الفريق' : 'Team Pulse',
    activityDesc: dir === 'rtl' ? 'أحدث الإنجازات والأنشطة' : 'Latest achievements and activities',
    completedTask: dir === 'rtl' ? 'أكمل المهمة' : 'completed the task',
    timeAgo2h: dir === 'rtl' ? 'قبل ساعتين' : '2 hours ago',
    timeAgo5h: dir === 'rtl' ? 'قبل 5 ساعات' : '5 hours ago',
    timeAgo1d: dir === 'rtl' ? 'أمس' : 'Yesterday',
    viewAllProjects: dir === 'rtl' ? 'تصفح المشاريع' : 'Browse Projects',
  };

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
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
          className="w-16 h-16 border-[5px] border-indigo-100 dark:border-indigo-900 border-t-indigo-500 rounded-full"
        />
      </div>
    );
  }

  const stats = [
    { label: 'projects_count', value: data?.activeProjects || 0, icon: FolderKanban, color: 'blue', trend: '+12%' },
    { label: 'pendingTasks', value: data?.pendingTasks || 0, icon: Clock, color: 'orange', trend: '+5%' },
    { label: 'completedTasks', value: data?.completedTasks || 0, icon: CheckCircle, color: 'green', trend: '+23%' },
    { label: 'needsAttention', value: data?.overdueTasks || 0, icon: AlertCircle, color: 'red', trend: '-8%' },
  ];

  // Helper to format relative time
  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
    if (diff < 60) return dir === 'rtl' ? 'الآن' : 'Just now';
    if (diff < 3600) return dir === 'rtl' ? `قبل ${Math.floor(diff/60)} دقيقة` : `${Math.floor(diff/60)}m ago`;
    if (diff < 86400) return dir === 'rtl' ? `قبل ${Math.floor(diff/3600)} ساعة` : `${Math.floor(diff/3600)}h ago`;
    return dir === 'rtl' ? `قبل ${Math.floor(diff/86400)} يوم` : `${Math.floor(diff/86400)}d ago`;
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-8 relative"
      dir={dir}
    >
      {/* Background Ambient Glow (Light/Dark mode adaptive) */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-400/20 dark:bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-multiply dark:mix-blend-screen" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-400/20 dark:bg-emerald-600/20 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-multiply dark:mix-blend-screen" />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200/50 dark:border-slate-700/50 text-indigo-600 dark:text-indigo-400 text-sm font-bold mb-4 shadow-sm"
          >
            <Sparkles size={16} className="animate-pulse text-amber-500" />
            <span>{t(greetingKey) === greetingKey ? fallbacks[greetingKey] : t(greetingKey)}</span>
          </motion.div>
          <h1 className="text-4xl font-black bg-gradient-to-r from-slate-900 via-indigo-800 to-slate-700 dark:from-white dark:via-indigo-300 dark:to-slate-300 bg-clip-text text-transparent">
            {t('dashboard') || 'Dashboard'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium text-lg">
            {t('dashboardSubtitle') === 'dashboardSubtitle' ? fallbacks.dashboardSubtitle : t('dashboardSubtitle')}
          </p>
        </div>
        
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/projects')}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold shadow-xl shadow-slate-900/20 dark:shadow-white/10 hover:shadow-2xl transition-all"
        >
          <FolderKanban size={18} />
          {t('viewAllProjects') === 'viewAllProjects' ? fallbacks.viewAllProjects : t('viewAllProjects')}
        </motion.button>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <StatCard key={idx} label={stat.label} value={stat.value} icon={stat.icon} color={stat.color} trend={stat.trend} />
        ))}
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Team Activity (2/3 width) */}
        <motion.div variants={itemVariants} className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-white/70 dark:bg-[#1e293b]/70 backdrop-blur-2xl rounded-3xl p-8 border border-white/50 dark:border-slate-700/50 shadow-xl dark:shadow-2xl h-full">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2 justify-start">
                  <TrendingUp className="text-emerald-500" /> {t('teamActivity') === 'teamActivity' ? fallbacks.teamActivity : t('teamActivity')}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                  {t('activityDesc') === 'activityDesc' ? fallbacks.activityDesc : t('activityDesc')}
                </p>
              </div>
            </div>

            {/* Timeline of activities */}
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 dark:before:via-slate-700 before:to-transparent">
              
              {data?.recentActivity?.length > 0 ? (
                data.recentActivity.map((activity, i) => (
                  <div key={activity.id || i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-[#1e293b] bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-md z-10">
                      <CheckCircle2 size={18} />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 group-hover:shadow-md transition-all">
                      <div className="flex items-center gap-2 mb-1">
                        {activity.user_avatar ? (
                          <img src={activity.user_avatar} className="w-6 h-6 rounded-full object-cover" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-xs font-bold">
                            {activity.user_name?.[0]?.toUpperCase()}
                          </div>
                        )}
                        <span className="font-bold text-slate-800 dark:text-white">{activity.user_name}</span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        {activity.action} <span className="font-bold text-indigo-500">"{activity.entity_name}"</span>
                      </p>
                      <div className="flex items-center gap-1 mt-2 text-xs font-bold text-slate-400">
                        <Timer size={12} /> {timeAgo(activity.created_at)}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-slate-500 italic py-4">لا توجد نشاطات حديثة</p>
              )}

            </div>
          </div>
        </motion.div>

        {/* Right Column: Alerts & AI (1/3 width) */}
        <div className="flex flex-col gap-6">
          
          {/* Predictive Warning Card */}
          <motion.div variants={itemVariants} className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border border-red-100 dark:border-red-500/20 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400 shadow-inner">
                <ShieldAlert size={20} className="animate-pulse" />
              </div>
              <h3 className="text-lg font-black text-red-900 dark:text-red-400">
                {t('predictiveAlerts') === 'predictiveAlerts' ? fallbacks.predictiveAlerts : t('predictiveAlerts')}
              </h3>
            </div>
            
            {data?.overdueTasks > 0 ? (
              <div className="bg-white/60 dark:bg-black/20 p-4 rounded-2xl backdrop-blur-sm border border-red-200/50 dark:border-red-500/10">
                <div className="flex items-start gap-2 mb-2">
                  <AlertTriangle size={16} className="text-orange-500 shrink-0 mt-0.5" />
                  <p className="text-sm font-bold text-slate-800 dark:text-white leading-relaxed">
                    {t('overdueWarning') === 'overdueWarning' ? fallbacks.overdueWarning : t('overdueWarning')}
                  </p>
                </div>
                <div className="mt-3 pt-3 border-t border-red-200/50 dark:border-red-900/30">
                  <span className="text-xs font-black text-red-600 dark:text-red-400 uppercase tracking-wider">
                    {data.overdueTasks} {dir === 'rtl' ? 'مهام متأخرة حرجة' : 'Critical Tasks'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-white/60 dark:bg-black/20 p-4 rounded-2xl backdrop-blur-sm border border-emerald-200/50 dark:border-emerald-500/10">
                 <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 leading-relaxed flex items-center gap-2">
                   <CheckCircle2 size={16} /> {t('onTrackMessage') === 'onTrackMessage' ? fallbacks.onTrackMessage : t('onTrackMessage')}
                 </p>
              </div>
            )}
          </motion.div>

          {/* AI Smart Suggestion Card */}
          <motion.div variants={itemVariants} className="relative overflow-hidden rounded-3xl p-6 bg-slate-900 dark:bg-slate-800 text-white shadow-xl shadow-indigo-900/20 border border-slate-700">
            {/* Glowing orb inside card */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/30 rounded-full blur-2xl" />
            
            <div className="relative z-10 flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                <BrainCircuit size={20} />
              </div>
              <h3 className="text-lg font-black text-white">
                {t('smartSuggestions') === 'smartSuggestions' ? fallbacks.smartSuggestions : t('smartSuggestions')}
              </h3>
            </div>
            
            <div className="bg-white/5 dark:bg-black/20 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <p className="text-sm text-slate-300 leading-relaxed font-medium">
                {t('aiTip') === 'aiTip' ? fallbacks.aiTip : t('aiTip')}
              </p>
              <button className="mt-4 w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                <Sparkles size={14} /> {dir === 'rtl' ? 'تطبيق الاقتراح' : 'Apply Suggestion'}
              </button>
            </div>
          </motion.div>

        </div>
      </div>
    </motion.div>
  );
}