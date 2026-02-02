import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import SprintPlannerView from './components/SprintPlannerView';
import KnowledgeBaseView from './components/KnowledgeBaseView';
import { ViewState, Note, Task } from './types';
import { INITIAL_NOTES, INITIAL_TASKS, INITIAL_FOLDERS } from './data';
import { Search, Command, FileText, CalendarDays, Bug } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // Lifted State
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  
  // Navigation State
  const [targetNoteId, setTargetNoteId] = useState<string | undefined>(undefined);
  
  // Command Palette State
  const [isCmdKOpen, setIsCmdKOpen] = useState(false);
  const [cmdSearch, setCmdSearch] = useState('');

  // Global Keyboard Listener
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCmdKOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const handleUpdateNote = (updatedNote: Note) => {
    setNotes(prev => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
  };

  const handleCreateNote = () => {
      const newNote: Note = {
          id: Math.random().toString(36).substr(2, 9),
          title: 'Untitled Note',
          folderId: 'a1',
          updatedAt: 'Just now',
          blocks: [{ id: '1', type: 'paragraph', content: '' }]
      };
      setNotes([newNote, ...notes]);
      setTargetNoteId(newNote.id);
      setCurrentView('knowledge');
  };

  const handleNavigate = (view: ViewState, id?: string) => {
      setCurrentView(view);
      if (view === 'knowledge' && id) {
          setTargetNoteId(id);
      }
  };

  const filteredCommands = [
      ...notes.map(n => ({ type: 'note', id: n.id, label: n.title, sub: 'Note' })),
      ...tasks.map(t => ({ type: 'task', id: t.id, label: `${t.key}: ${t.title}`, sub: t.type })),
      { type: 'action', id: 'create-note', label: 'Create new note', sub: 'Action' },
      { type: 'view', id: 'dashboard', label: 'Go to Dashboard', sub: 'Navigation' },
  ].filter(item => item.label.toLowerCase().includes(cmdSearch.toLowerCase())).slice(0, 8);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'planner':
        return <SprintPlannerView />;
      case 'knowledge':
        return <KnowledgeBaseView 
                  notes={notes} 
                  folders={INITIAL_FOLDERS}
                  onUpdateNote={handleUpdateNote}
                  onCreateNote={handleCreateNote}
                  onNavigate={handleNavigate}
                  initialNoteId={targetNoteId}
               />;
      case 'settings':
        return (
            <div className="flex-1 flex items-center justify-center text-slate-400">
                <div className="text-center">
                    <h2 className="text-xl font-medium text-slate-600">Settings</h2>
                    <p>Work in progress...</p>
                </div>
            </div>
        );
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden text-slate-900 font-sans relative">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      <main className="flex-1 flex flex-col h-full min-w-0">
        {renderView()}
      </main>

      {/* Global Command Palette Overlay */}
      {isCmdKOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm flex items-start justify-center pt-[20vh]" onClick={() => setIsCmdKOpen(false)}>
              <div 
                className="bg-white w-[600px] rounded-xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200"
                onClick={e => e.stopPropagation()}
              >
                  <div className="flex items-center px-4 border-b border-slate-100">
                      <Search className="text-slate-400" size={20} />
                      <input 
                        autoFocus
                        placeholder="Type a command or search..."
                        className="w-full py-4 px-3 text-lg outline-none placeholder:text-slate-300 text-slate-700"
                        value={cmdSearch}
                        onChange={e => setCmdSearch(e.target.value)}
                      />
                      <div className="flex gap-1">
                         <span className="text-xs font-bold text-slate-300 bg-slate-100 px-1.5 py-0.5 rounded">ESC</span>
                      </div>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto p-2">
                      {filteredCommands.map((item, idx) => (
                          <div 
                             key={item.id + idx}
                             onClick={() => {
                                 setIsCmdKOpen(false);
                                 if (item.type === 'note') handleNavigate('knowledge', item.id);
                                 if (item.type === 'task') setCurrentView('planner');
                                 if (item.id === 'create-note') handleCreateNote();
                                 if (item.type === 'view') setCurrentView('dashboard');
                             }}
                             className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-slate-100 group ${idx === 0 ? 'bg-indigo-50/50' : ''}`}
                          >
                              <div className={`p-2 rounded-md ${
                                  item.type === 'note' ? 'bg-white text-slate-500 border border-slate-200' : 
                                  item.type === 'task' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100'
                              }`}>
                                  {item.type === 'note' ? <FileText size={16} /> : item.type === 'task' ? <Bug size={16} /> : <Command size={16} />}
                              </div>
                              <div className="flex-1">
                                  <div className="text-sm font-medium text-slate-700 group-hover:text-indigo-700">{item.label}</div>
                                  <div className="text-xs text-slate-400">{item.sub}</div>
                              </div>
                              {idx === 0 && <span className="text-xs text-indigo-400 font-medium px-2">Jump to</span>}
                          </div>
                      ))}
                      {filteredCommands.length === 0 && (
                          <div className="p-8 text-center text-slate-400">No results found.</div>
                      )}
                  </div>
                  <div className="bg-slate-50 p-2 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400 px-4">
                      <span>ProTip: Use <strong className="text-slate-500">Cmd+K</strong> to open this anytime.</span>
                      <span>TesterOS Pro</span>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default App;
