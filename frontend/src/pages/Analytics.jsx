import { useEffect, useState } from 'react';
import { Activity, Layers, Target, TrendingUp, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import StatCard from '../components/StatCard';
import DonutChart from '../components/charts/DonutChart';
import PriorityBarChart from '../components/charts/BarChart';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // جلب البيانات من السيرفر عند تحميل الصفحة
  useEffect(() => {
    api.getWorkspaceAnalytics()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // حالة التحميل بشكل أنيق ومتحرك
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-slate-400">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mb-4 text-primary-500"
        >
          <Activity size={48} />
        </motion.div>
        <p className="animate-pulse font-bold tracking-widest text-sm uppercase">Analyzing Data...</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-8 p-2"
    >
      {/* الترويسة العلوية */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">Workspace Insights</h1>
          <p className="text-slate-500 mt-1 font-medium">Real-time performance metrics and task distribution.</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
          <span className="text-xs font-black text-slate-600 uppercase">Live Reports</span>
        </div>
      </div>

      {/* بطاقات الإحصائيات الرئيسية بتنسيق مطور */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          label="Overall Progress"
          value={`${data?.overallProgress ?? 0}%`}
          icon={TrendingUp}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          trend="+5.2%" // إضافة لمسة جمالية توحي بالنمو
        />
        <StatCard
          label="Total Active Tasks"
          value={data?.totalTasks ?? 0}
          icon={Layers}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
        />
        <StatCard
          label="Closed Projects"
          value={data?.completedProjects ?? 0}
          icon={Target}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
      </div>

      {/* قسم الرسوم البيانية التفاعلية */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* توزيع حالة المهام */}
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-orange-50 text-orange-600 rounded-xl">
              <PieChartIcon size={20} />
            </div>
            <h2 className="font-black text-slate-800 tracking-tight">Status Distribution</h2>
          </div>
          <div className="h-[300px] w-full">
            <DonutChart data={data?.taskStatusDist || []} />
          </div>
        </motion.div>

        {/* توزيع المهام حسب الأولوية */}
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <BarChart3 size={20} />
            </div>
            <h2 className="font-black text-slate-800 tracking-tight">Priority Analytics</h2>
          </div>
          <div className="h-[300px] w-full">
            <PriorityBarChart data={data?.taskPriorityDist || []} />
          </div>
        </motion.div>

      </div>

      {/* تلميحات الذكاء الاصطناعي بناءً على الإحصائيات */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl shadow-slate-200">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
            <Activity className="text-primary-400" size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black italic">Performance Optimization</h3>
            <p className="text-slate-400 text-sm mt-1">Based on current velocity, you might finish "Project X" 2 days earlier.</p>
          </div>
        </div>
        <button className="bg-primary-600 hover:bg-primary-500 text-white px-8 py-4 rounded-2xl font-black text-sm transition-all whitespace-nowrap">
          View Detailed Reports
        </button>
      </div>
    </motion.div>
  );
}