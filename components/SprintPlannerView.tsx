import React, { useState, useMemo } from 'react';
import { Task } from '../types';
import { INITIAL_TASKS } from '../data'; // Use centralized data
import { 
  GripVertical, 
  Plus
} from 'lucide-react';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const START_DATE = new Date('2023-10-23'); // Monday

const SprintPlannerView: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [sprintName, setSprintName] = useState('Sprint 42');

  // Generate 2 weeks of dates
  const calendarDays = useMemo(() => {
    const days: { dateStr: string; label: string; capacity: number }[] = [];
    for (let i = 0; i < 12; i++) { 
       const d = new Date(START_DATE);
       d.setDate(START_DATE.getDate() + i);
       if (d.getDay() !== 0 && d.getDay() !== 6) {
         days.push({
           dateStr: d.toISOString().split('T')[0],
           label: `${WEEK_DAYS[d.getDay() - 1]} ${d.getDate()}`,
           capacity: 6 
         });
       }
    }
    return days.slice(0, 10);
  }, []);

  const handleTaskMove = (taskId: string, targetDateStr?: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      if (targetDateStr) {
        return { ...t, status: 'assigned', assignedDate: targetDateStr };
      } else {
        return { ...t, status: 'pool', assignedDate: undefined };
      }
    }));
  };

  const getDayMetrics = (dateStr: string) => {
    const dayTasks = tasks.filter(t => t.status === 'assigned' && t.assignedDate === dateStr);
    const usedPoints = dayTasks.reduce((acc, t) => acc + t.points, 0);
    const usedHours = usedPoints * 4; // 1 pt = 4 hours
    return { dayTasks, usedHours };
  };

  const totalPoints = tasks.filter(t => t.status === 'assigned').reduce((acc, t) => acc + t.points, 0);

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <input 
            value={sprintName}
            onChange={(e) => setSprintName(e.target.value)}
            className="text-xl font-bold text-slate-900 border-none bg-transparent focus:ring-0 focus:outline-none hover:bg-slate-50 rounded px-2 -ml-2 transition-colors"
          />
          <div className="h-6 w-px bg-slate-200"></div>
          <div className="flex gap-4 text-sm">
             <div className="flex flex-col">
               <span className="text-slate-400 text-xs uppercase font-semibold">Total Points</span>
               <span className="font-mono font-medium text-slate-700">{totalPoints} pts</span>
             </div>
             <div className="flex flex-col">
               <span className="text-slate-400 text-xs uppercase font-semibold">Est. Hours</span>
               <span className="font-mono font-medium text-slate-700">{totalPoints * 4} h</span>
             </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200">
               <Plus size={16} /> Add Task
            </button>
        </div>
      </div>

      {/* Task Pool */}
      <div className="bg-slate-50 border-b border-slate-200 p-4 shrink-0 overflow-x-auto">
        <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Backlog / Pool</h3>
            <span className="bg-slate-200 text-slate-600 text-[10px] px-1.5 rounded-full">{tasks.filter(t => t.status === 'pool').length}</span>
        </div>
        <div className="flex gap-3 pb-2">
          {tasks.filter(t => t.status === 'pool').map(task => (
            <div 
              key={task.id}
              onClick={() => handleTaskMove(task.id, '2023-10-23')} 
              className="flex-shrink-0 w-64 bg-white p-3 rounded-lg border border-slate-200 shadow-sm cursor-pointer hover:border-indigo-400 hover:shadow-md transition-all group"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-mono text-slate-400">{task.key}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                    task.type === 'bug' 
                    ? 'bg-red-50 text-red-600 border-red-100' 
                    : 'bg-green-50 text-green-600 border-green-100'
                }`}>
                  {task.type}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-700 line-clamp-2 group-hover:text-indigo-600">{task.title}</p>
              <div className="mt-3 flex items-center justify-between">
                 <div className="flex items-center gap-1 text-slate-400">
                    <GripVertical size={14} />
                 </div>
                 <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">{task.points} pts</span>
              </div>
            </div>
          ))}
          {tasks.filter(t => t.status === 'pool').length === 0 && (
            <div className="text-slate-400 text-sm italic p-4">Pool is empty. Great job!</div>
          )}
        </div>
      </div>

      {/* Main Calendar Grid */}
      <div className="flex-1 overflow-auto p-4">
        <div className="flex h-full min-w-[1200px] gap-4">
           {calendarDays.map((day) => {
             const { dayTasks, usedHours } = getDayMetrics(day.dateStr);
             const capacityStatus = usedHours > day.capacity ? 'over' : usedHours === day.capacity ? 'full' : 'ok';
             const progressPercent = Math.min(100, (usedHours / day.capacity) * 100);

             return (
               <div key={day.dateStr} className="flex-1 min-w-[200px] flex flex-col h-full bg-slate-100/50 rounded-xl border border-slate-200">
                  {/* Column Header */}
                  <div className={`p-3 border-b border-slate-200 rounded-t-xl bg-white sticky top-0 z-10 ${
                      capacityStatus === 'over' ? 'bg-red-50/50' : ''
                  }`}>
                     <div className="flex justify-between items-baseline mb-2">
                        <span className="font-semibold text-slate-700">{day.label}</span>
                        <span className={`text-xs font-medium ${
                            capacityStatus === 'over' ? 'text-red-600' : 'text-slate-400'
                        }`}>
                            {usedHours}h / {day.capacity}h
                        </span>
                     </div>
                     {/* Capacity Bar */}
                     <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${
                              capacityStatus === 'over' ? 'bg-red-500' : 
                              capacityStatus === 'full' ? 'bg-amber-400' : 'bg-emerald-500'
                          }`} 
                          style={{ width: `${progressPercent}%` }}
                        ></div>
                     </div>
                  </div>

                  {/* Drop Zone */}
                  <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                     {dayTasks.map(task => (
                       <div 
                         key={task.id}
                         onClick={() => handleTaskMove(task.id)} 
                         className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm cursor-pointer hover:border-red-300 group relative"
                       >
                         <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 bg-red-500 text-white rounded-full p-0.5 transition-opacity">
                            <Plus size={10} className="rotate-45" />
                         </div>
                         <div className="flex justify-between items-start mb-1">
                            <span className="text-[10px] font-mono text-slate-400">{task.key}</span>
                            <span className={`w-2 h-2 rounded-full ${task.type === 'bug' ? 'bg-red-500' : 'bg-green-500'}`}></span>
                         </div>
                         <p className="text-xs font-medium text-slate-700 leading-tight mb-2">{task.title}</p>
                         <div className="flex items-center justify-between">
                            <span className="text-[10px] text-slate-400">{task.points * 4}h</span>
                            <span className="text-[10px] font-mono bg-slate-50 px-1.5 rounded text-slate-500">{task.points}p</span>
                         </div>
                       </div>
                     ))}
                     {dayTasks.length === 0 && (
                       <div className="h-full border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center">
                          <span className="text-slate-300 text-xs">Free Day</span>
                       </div>
                     )}
                  </div>
               </div>
             );
           })}
        </div>
      </div>
    </div>
  );
};

export default SprintPlannerView;
