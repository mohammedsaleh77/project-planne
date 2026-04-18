import { useNavigate } from 'react-router-dom';
import { Clock, Calendar, ChevronRight, Layout } from 'lucide-react';
import { motion } from 'framer-motion';

const STATUS_STYLES = {
  Active: 'bg-blue-50 text-blue-600 border-blue-100',
  Completed: 'bg-green-50 text-green-600 border-green-100',
  Paused: 'bg-amber-50 text-amber-600 border-amber-100',
  Overdue: 'bg-red-50 text-red-600 border-red-100',
};

export default function ProjectCard({ project }) {
  const navigate = useNavigate();
  
  // نسبة الإنجاز الافتراضية إذا لم تكن موجودة
  const progress = project.progress ?? 0;

  return (
    <motion.div
      whileHover={{ y: -8 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 cursor-pointer flex flex-col gap-5"
      onClick={() => navigate(`/projects/${project.id}`)}
      id={`project-card-${project.id}`}
    >
      {/* الجزء العلوي: الأيقونة والحالة */}
      <div className="flex items-start justify-between">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transform group-hover:rotate-6 transition-transform duration-300"
          style={{ 
            background: `linear-gradient(135deg, ${project.color || '#3b82f6'}, ${project.color ? project.color + 'dd' : '#2563eb'})`,
            boxShadow: `0 8px 16px -4px ${project.color || '#3b82f6'}44`
          }}
        >
          <Layout size={28} />
        </div>
        
        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${STATUS_STYLES[project.status] || STATUS_STYLES.Active}`}>
          {project.status || 'نشط'}
        </span>
      </div>

      {/* الوسط: العنوان والوصف */}
      <div className="flex-1">
        <h3 className="font-black text-slate-900 text-lg leading-tight group-hover:text-primary-600 transition-colors">
          {project.name}
        </h3>
        {project.description && (
          <p className="text-sm text-slate-500 mt-2 line-clamp-2 leading-relaxed font-medium">
            {project.description}
          </p>
        )}
      </div>

      {/* الجزء السفلي: التقدم والمعلومات الإضافية */}
      <div className="pt-4 border-t border-slate-50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">نسبة الإنجاز</span>
          <span className="text-xs font-black text-primary-600">{progress}%</span>
        </div>
        
        {/* شريط التقدم المطور */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{ backgroundColor: project.color || '#3b82f6' }}
          />
        </div>

        <div className="flex items-center justify-between mt-5">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Clock size={14} />
              <span className="text-xs font-bold">3 أيام متبقية</span>
            </div>
          </div>
          
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
            <ChevronRight size={18} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}