import { useState } from 'react';
import { Sparkles, Play, Save, ChevronRight, Clock, Tag, BrainCircuit, Wand2 } from 'lucide-react';
import { api } from '../api/client';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// تعريف أنماط الأولوية بألوان متدرجة عصرية
const PRIORITY_STYLES = {
  critical: 'bg-red-50 text-red-600 border-red-100',
  high: 'bg-orange-50 text-orange-600 border-orange-100',
  medium: 'bg-blue-50 text-blue-600 border-blue-100',
  low: 'bg-slate-50 text-slate-600 border-slate-100',
};

export default function AIPlanner() {
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState('');
  const [goals, setGoals] = useState('');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // دالة التعامل مع توليد الخطة عبر الذكاء الاصطناعي
  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!goals.trim()) return;
    setError('');
    setLoading(true);
    setPlan(null);
    setSaved(false);
    try {
      const result = await api.generatePlan({ projectName: projectName.trim(), goals: goals.trim() });
      setPlan(result);
    } catch (err) {
      setError(err.message || 'Failed to generate plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // دالة حفظ الخطة المتولدة كمشروع فعلي
  const handleSave = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      await api.savePlan({
        name: plan.projectName,
        description: goals,
        tasks: plan.tasks
      });
      setSaved(true);
      setTimeout(() => navigate('/projects'), 1500);
    } catch (err) {
      setError('Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 flex flex-col gap-8">
      {/* الترويسة مع أيقونة متحركة */}
      <div className="flex items-center gap-4">
        <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl shadow-lg shadow-purple-200">
          <BrainCircuit className="text-white" size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">AI Project Planner</h1>
          <p className="text-slate-500 font-medium">Transform your ideas into a structured roadmap in seconds.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* قسم المدخلات (النموذج) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm"
        >
          <form onSubmit={handleGenerate} className="flex flex-col gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Project Name</label>
              <input
                className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-purple-500 transition-all outline-none"
                placeholder="e.g. Mobile App Launch"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">What are your goals?</label>
              <textarea
                className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-purple-500 transition-all outline-none min-h-[150px] resize-none"
                placeholder="Describe what you want to achieve..."
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                required
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-3 shadow-xl shadow-slate-200 disabled:opacity-50 transition-all"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Thinking...</span>
                </div>
              ) : (
                <>
                  <Sparkles size={18} className="text-purple-400" />
                  <span>Generate Blueprint</span>
                </>
              )}
            </motion.button>
          </form>

          {error && (
            <p className="mt-4 text-red-500 text-xs font-bold text-center bg-red-50 p-3 rounded-xl">{error}</p>
          )}
        </motion.div>

        {/* قسم عرض النتائج المتولدة */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!plan && !loading && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="h-full border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center p-12 text-center text-slate-400"
              >
                <div className="p-5 bg-slate-50 rounded-full mb-4">
                  <Sparkles size={48} className="opacity-20" />
                </div>
                <p className="font-bold">Your AI-generated plan will appear here.</p>
                <p className="text-xs mt-2">Enter your project details to start magic.</p>
              </motion.div>
            )}

            {loading && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="space-y-4"
              >
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-20 bg-slate-100 animate-pulse rounded-2xl" />
                ))}
              </motion.div>
            )}

            {plan && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col max-h-[700px]"
              >
                {/* رأس الخطة */}
                <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-black">{plan.projectName || 'Proposed Plan'}</h2>
                    <p className="text-xs text-slate-400 font-medium">AI generated {plan.tasks?.length || 0} essential tasks</p>
                  </div>
                  <div className="p-2 bg-white/10 rounded-xl">
                    <MagicWand size={20} className="text-purple-400" />
                  </div>
                </div>

                {/* قائمة المهام */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                  {plan.tasks?.map((task, idx) => (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-100 hover:border-purple-200 transition-colors bg-slate-50/50 group"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-900 text-sm group-hover:text-purple-600 transition-colors">{task.title}</h4>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{task.description}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium}`}>
                          {task.priority}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                          <Clock size={12} /> {task.estimatedHours || 2}h
                        </div>
                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                          <Tag size={12} /> {task.tags?.[0] || 'Task'}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* زر الحفظ النهائي */}
                <div className="p-6 bg-slate-50 border-t border-slate-100">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSave}
                    disabled={saving || saved}
                    className={`w-full py-4 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                      saved ? 'bg-green-600 shadow-green-100' : 'bg-primary-600 shadow-primary-100'
                    }`}
                  >
                    {saved ? (
                      <>
                        <ChevronRight size={18} />
                        <span>Project Saved Successfully!</span>
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        <span>{saving ? 'Saving Project...' : 'Convert to Official Project'}</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}