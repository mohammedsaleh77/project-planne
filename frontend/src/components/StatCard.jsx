import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

export default function StatCard({ label, value, icon: Icon, color = 'primary', trend }) {
  const { t } = useLanguage();
  
  const colorClasses = {
    primary: { bg: 'from-primary-500 to-primary-600', light: 'bg-primary-50', text: 'text-primary-600' },
    blue: { bg: 'from-blue-500 to-blue-600', light: 'bg-blue-50', text: 'text-blue-600' },
    purple: { bg: 'from-purple-500 to-purple-600', light: 'bg-purple-50', text: 'text-purple-600' },
    green: { bg: 'from-emerald-500 to-emerald-600', light: 'bg-emerald-50', text: 'text-emerald-600' },
    orange: { bg: 'from-orange-500 to-orange-600', light: 'bg-orange-50', text: 'text-orange-600' },
    red: { bg: 'from-red-500 to-red-600', light: 'bg-red-50', text: 'text-red-600' },
  };
  
  const colors = colorClasses[color] || colorClasses.primary;
  
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="group relative overflow-hidden rounded-3xl bg-white/80 dark:bg-[#1e293b]/70 backdrop-blur-xl border border-white/30 dark:border-slate-700/50 shadow-xl hover:shadow-2xl transition-all duration-500"
    >
      {/* Animated gradient background */}
      <div className={`absolute -inset-1 bg-gradient-to-r ${colors.bg} opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-500`} />
      
      <div className="relative p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t(label) || label}
            </p>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-2">
              {value}
            </p>
            {trend && (
              <p className="text-xs text-green-500 mt-1 font-medium">↑ {trend}</p>
            )}
          </div>
          
          {/* Glass icon */}
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colors.bg} flex items-center justify-center shadow-lg transform group-hover:rotate-6 group-hover:scale-110 transition-all duration-300`}>
            <Icon size={26} className="text-white" />
          </div>
        </div>
        
        {/* Bottom accent bar */}
        <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${colors.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      </div>
    </motion.div>
  );
}