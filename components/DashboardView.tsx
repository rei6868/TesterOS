import React from 'react';
import { 
  Bug, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  ExternalLink,
  GitPullRequest,
  Figma,
  Activity
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const chartData = [
  { name: 'Mon', bugs: 2 },
  { name: 'Tue', bugs: 5 },
  { name: 'Wed', bugs: 3 },
  { name: 'Thu', bugs: 8 },
  { name: 'Fri', bugs: 4 },
  { name: 'Sat', bugs: 1 },
  { name: 'Sun', bugs: 0 },
];

const DashboardView: React.FC = () => {
  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-50 p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">Good Morning, Alex</h1>
        <p className="text-slate-500 text-sm mt-1">Here's what's happening in your workspace today.</p>
      </header>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Active Sprint Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Clock size={20} />
            </div>
            <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">On Track</span>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Active Sprint: <span className="text-slate-900">Sprint 42</span></p>
            <h3 className="text-3xl font-bold text-slate-900">4 <span className="text-base font-normal text-slate-400">days left</span></h3>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-blue-600 h-full rounded-full" style={{ width: '65%' }}></div>
          </div>
        </div>

        {/* Bugs Logged Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <Bug size={20} />
            </div>
            <span className="text-xs font-medium text-red-600 flex items-center">
              +12% <ArrowUpRight size={12} className="ml-1" />
            </span>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium mb-1">Bugs Logged</p>
              <h3 className="text-3xl font-bold text-slate-900">23</h3>
            </div>
            <div className="w-24 h-12">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData}>
                   <Bar dataKey="bugs" radius={[2, 2, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 3 ? '#DC2626' : '#E2E8F0'} />
                      ))}
                   </Bar>
                 </BarChart>
               </ResponsiveContainer>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2">Peak activity on Thursday</p>
        </div>

        {/* Test Coverage Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-40">
           <div className="flex justify-between items-start">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">Test Coverage</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold text-slate-900">84.2%</h3>
              <span className="text-sm text-slate-400">target 85%</span>
            </div>
          </div>
          <div className="flex gap-1 mt-2">
            {[1,2,3,4,5].map((i) => (
               <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= 4 ? 'bg-indigo-600' : 'bg-slate-100'}`}></div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-semibold text-slate-900">Recent Activity</h3>
            <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">View All</button>
          </div>
          <div className="divide-y divide-slate-100">
            {[
              { title: 'Bug NCOP-492 Re-opened', user: 'Sarah J.', time: '20 min ago', type: 'bug' },
              { title: 'Test Plan updated for User Auth', user: 'Alex C.', time: '1 hour ago', type: 'doc' },
              { title: 'Regression Suite v2.1 Passed', user: 'Jenkins', time: '2 hours ago', type: 'system' },
              { title: 'New Requirement: Dark Mode', user: 'Product Team', time: '4 hours ago', type: 'story' },
            ].map((item, idx) => (
              <div key={idx} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  item.type === 'bug' ? 'bg-red-500' : 
                  item.type === 'system' ? 'bg-green-500' : 
                  item.type === 'doc' ? 'bg-blue-500' : 'bg-slate-400'
                }`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">by {item.user}</p>
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="font-semibold text-slate-900 mb-4">Quick Links</h3>
          <div className="space-y-3">
             <a href="#" className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50 group transition-all">
                <div className="bg-blue-100 p-2 rounded-md group-hover:bg-blue-200 text-blue-700">
                  <GitPullRequest size={18} />
                </div>
                <div className="flex-1">
                  <span className="block text-sm font-medium text-slate-700 group-hover:text-blue-900">Jira Board</span>
                  <span className="block text-xs text-slate-400">Sprint 42 Active</span>
                </div>
                <ExternalLink size={14} className="text-slate-300 group-hover:text-blue-400" />
             </a>

             <a href="#" className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:border-purple-200 hover:bg-purple-50 group transition-all">
                <div className="bg-purple-100 p-2 rounded-md group-hover:bg-purple-200 text-purple-700">
                  <Figma size={18} />
                </div>
                <div className="flex-1">
                  <span className="block text-sm font-medium text-slate-700 group-hover:text-purple-900">Figma Prototypes</span>
                  <span className="block text-xs text-slate-400">Mobile V2</span>
                </div>
                <ExternalLink size={14} className="text-slate-300 group-hover:text-purple-400" />
             </a>

             <a href="#" className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:border-green-200 hover:bg-green-50 group transition-all">
                <div className="bg-green-100 p-2 rounded-md group-hover:bg-green-200 text-green-700">
                  <Activity size={18} />
                </div>
                <div className="flex-1">
                  <span className="block text-sm font-medium text-slate-700 group-hover:text-green-900">Staging Env</span>
                  <span className="block text-xs text-slate-400">v2.4.0-rc1</span>
                </div>
                <ExternalLink size={14} className="text-slate-300 group-hover:text-green-400" />
             </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;