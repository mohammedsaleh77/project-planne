import { useState } from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import Modal from './Modal';
import { motion, AnimatePresence } from 'framer-motion';

const COLUMNS = [
  { key: 'todo', label: 'todo', color: 'bg-slate-400' },
  { key: 'in_progress', label: 'inProgress', color: 'bg-blue-500' },
  { key: 'review', label: 'review', color: 'bg-yellow-500' },
  { key: 'done', label: 'done', color: 'bg-green-500' },
];

const PRIORITY_STYLES = {
  critical: 'priority-critical',
  high: 'priority-high',
  medium: 'priority-medium',
  low: 'priority-low',
};

function KanbanCard({ task, onMove, onDelete, index }) {
  const { t } = useLanguage();
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.02 }}
      className="group bg-white dark:bg-[#1e293b] rounded-xl p-3 shadow-md border border-slate-100 dark:border-slate-700 cursor-pointer transition-all duration-200 hover:shadow-xl"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug flex-1">
          {task.title}
        </p>
        <button
          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all flex-shrink-0"
          onClick={() => onDelete(task.id)}
        >
          <Trash2 size={14} />
        </button>
      </div>
      
      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 line-clamp-2">
          {task.description}
        </p>
      )}
      
      <div className="flex items-center justify-between gap-2 mt-2">
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${PRIORITY_STYLES[task.priority] || 'priority-medium'}`}>
          {task.priority || 'medium'}
        </span>
        {task.estimated_hours > 0 && (
          <span className="text-xs text-slate-400">{task.estimated_hours}h</span>
        )}
      </div>
      
      {/* Move buttons */}
      <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-all flex-wrap">
        {COLUMNS.filter(c => c.key !== task.status).map(c => (
          <button
            key={c.key}
            onClick={() => onMove(task.id, c.key)}
            className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full transition-all"
          >
            → {t(c.label)}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

export default function KanbanBoard({ projectId, tasks, onRefresh }) {
  const { t } = useLanguage();
  const [showModal, setShowModal] = useState(false);

  const grouped = COLUMNS.reduce((acc, col) => {
    acc[col.key] = tasks.filter(t => t.status === col.key);
    return acc;
  }, {});

  const handleMove = async (taskId, newStatus) => {
    try {
      await api.updateTask(taskId, { status: newStatus });
      onRefresh?.();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm(t('delete'))) return;
    try {
      await api.deleteTask(taskId);
      onRefresh?.();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <div className="kanban-wrapper flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map(col => (
          <div key={col.key} className="flex-shrink-0 w-80 bg-slate-100/80 dark:bg-slate-800/40 rounded-2xl p-4 flex flex-col gap-3 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
            <div className="flex items-center justify-between mb-1 px-1">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${col.color}`} />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t(col.label)}
                </span>
              </div>
              <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center">
                {grouped[col.key].length}
              </span>
            </div>

            <div className="flex flex-col gap-2 min-h-[200px]">
              <AnimatePresence>
                {grouped[col.key].map((task, idx) => (
                  <KanbanCard
                    key={task.id}
                    task={task}
                    index={idx}
                    onMove={handleMove}
                    onDelete={handleDelete}
                  />
                ))}
              </AnimatePresence>
            </div>

            {col.key === 'todo' && (
              <button
                className="flex items-center gap-2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 text-sm px-3 py-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-150 cursor-pointer mt-1 border-2 border-dashed border-slate-200 dark:border-slate-700 justify-center"
                onClick={() => setShowModal(true)}
              >
                <Plus size={14} />
                {t('newTask')}
              </button>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <Modal
          type="task"
          projectId={projectId}
          onClose={() => setShowModal(false)}
          onSave={() => {
            setShowModal(false);
            onRefresh?.();
          }}
        />
      )}
    </>
  );
}