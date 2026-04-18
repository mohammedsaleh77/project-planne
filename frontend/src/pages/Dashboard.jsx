import { useEffect, useState } from 'react';
import { FolderKanban, Clock, CheckCircle, AlertCircle, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../api/client';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const d = await api.getDashboard();
      setData(d);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => {
    load();
    const handler = () => load();
    window.addEventListener('project-created', handler);
    return () => window.removeEventListener('project-created', handler);
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400">جاري التحميل...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-8">
      <div>
        <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          لوحة <span className="text-blue-600">التحكم</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">مرحباً بك مجدداً، إليك ملخص أداء مشاريعك.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { label: 'المشاريع', value: data?.activeProjects, icon: FolderKanban, color: 'blue' },
          { label: 'مهام معلقة', value: data?.pendingTasks, icon: Clock, color: 'yellow' },
          { label: 'تم إنجازه', value: data?.completedTasks, icon: CheckCircle, color: 'green' },
          { label: 'تحتاج انتباه', value: data?.overdueTasks, icon: AlertCircle, color: 'red' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-[#1e293b] p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800/50 shadow-sm hover:shadow-xl transition-all group">
            <div className="flex justify-between items-start">
              <div className={`p-4 rounded-2xl bg-blue-50 dark:bg-blue-500/10 text-blue-600`}>
                <stat.icon size={28} />
              </div>
              <ArrowUpRight size={20} className="text-slate-300 group-hover:text-blue-500" />
            </div>
            <div className="mt-6">
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-4xl font-black text-slate-900 dark:text-white mt-2">{stat.value || 0}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-[#1e293b] rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800/50">
           <h3 className="text-xl font-black mb-6 dark:text-white">النشاط الأخير</h3>
           {/* هنا يمكن إضافة قائمة النشاط */}
           <p className="text-slate-400 text-sm italic">لا توجد نشاطات حديثة لعرضها</p>
        </div>
        
        <div className="space-y-6">
          <div className="bg-blue-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
            <h3 className="text-xl font-black mb-2 relative z-10">الخطة الذكية</h3>
            <p className="text-blue-100 text-sm mb-6 relative z-10">استخدم الذكاء الاصطناعي لتخطيط مشروعك القادم في ثوانٍ.</p>
            <button className="bg-white text-blue-600 px-6 py-3 rounded-2xl font-black text-sm relative z-10 shadow-sm active:scale-95 transition-all">ابدأ التخطيط الآن</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}