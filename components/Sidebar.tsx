import React from 'react';
import { 
  Activity, 
  LayoutDashboard, 
  CalendarDays, 
  BookOpen, 
  Settings, 
  User, 
  LogOut 
} from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
  const navItems = [
    { id: 'dashboard' as ViewState, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'planner' as ViewState, label: 'Sprint Planner', icon: CalendarDays },
    { id: 'knowledge' as ViewState, label: 'Knowledge Base', icon: BookOpen },
    { id: 'settings' as ViewState, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-full border-r border-slate-800 flex-shrink-0">
      {/* Brand */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <div className="bg-indigo-600 p-1.5 rounded-lg mr-3">
          <Activity size={20} className="text-white" />
        </div>
        <span className="text-white font-semibold text-lg tracking-tight">TesterOS Pro</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-600/10 text-indigo-400'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={18} className={`mr-3 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Footer / Profile */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white border border-slate-600">
            <User size={14} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">Alex Chen</p>
            <p className="text-xs text-slate-500 truncate">Lead QA Engineer</p>
          </div>
          <LogOut size={14} className="text-slate-500 hover:text-white" />
        </div>
        <div className="mt-2 text-center">
          <p className="text-[10px] text-slate-600 font-mono">v2.4.0-stable</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
