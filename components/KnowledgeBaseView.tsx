import React, { useState, useRef, useEffect } from 'react';
import { 
  Folder, FileText, Search, Plus, Save, MoreHorizontal, ChevronRight, Hash, 
  Archive, Layers, Box, GripVertical, Image as ImageIcon, CheckSquare, 
  List, Code, Type, AlertCircle, Smile
} from 'lucide-react';
import { Note, Folder as FolderType, Block } from '../types';

// --- Props ---
interface KnowledgeBaseViewProps {
  notes: Note[];
  folders: FolderType[];
  onUpdateNote: (note: Note) => void;
  onCreateNote: () => void;
  onNavigate: (view: 'dashboard' | 'planner' | 'knowledge' | 'settings', noteId?: string) => void;
  initialNoteId?: string;
}

// --- Icons Helper ---
const getIconForType = (type: FolderType['type']) => {
  switch(type) {
    case 'project': return <Layers size={14} className="text-blue-500" />;
    case 'area': return <Box size={14} className="text-emerald-500" />;
    case 'resource': return <Hash size={14} className="text-purple-500" />;
    case 'archive': return <Archive size={14} className="text-slate-400" />;
  }
};

// --- Smart Chip Component ---
const JiraChip: React.FC<{ id: string }> = ({ id }) => {
  const isBug = id.includes('NCOP') && (parseInt(id.split('-')[1]) % 2 !== 0); // Mock logic
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium align-middle mx-1 cursor-pointer select-none transition-colors group relative ${
      isBug ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100' : 'bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100'
    }`}>
       <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
       {id}
       {/* Tooltip */}
       <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block w-48 bg-slate-900 text-white p-2 rounded-lg z-50 shadow-xl">
          <span className="block text-xs font-bold text-white mb-0.5">{id}: {isBug ? 'Fix Login Crash' : 'Implement Dark Mode'}</span>
          <span className="block text-[10px] text-slate-400">Status: In Progress • Sprint 42</span>
       </span>
    </span>
  );
};

const WikiLink: React.FC<{ title: string; onClick: () => void }> = ({ title, onClick }) => (
    <span 
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="inline-flex items-center gap-1 text-indigo-600 font-medium hover:underline cursor-pointer select-none bg-indigo-50 px-1 rounded mx-0.5"
    >
      <FileText size={10} />
      {title}
    </span>
);

// --- Rich Text Renderer ---
const RichText: React.FC<{ content: string; notes: Note[]; onNavigate: (id: string) => void }> = ({ content, notes, onNavigate }) => {
    // Split by Regex for Jira (NCOP-123) and Wiki Links ([[id]])
    // Regex logic: Capture ([[.*?]]) OR (NCOP-\d+)
    const parts = content.split(/(\[\[.*?\]\])|(NCOP-\d+)/g).filter(Boolean);

    return (
        <span className="whitespace-pre-wrap leading-relaxed text-slate-700">
            {parts.map((part, i) => {
                if (part.startsWith('[[') && part.endsWith(']]')) {
                    const id = part.slice(2, -2);
                    const note = notes.find(n => n.id === id);
                    return note ? (
                        <WikiLink key={i} title={note.title} onClick={() => onNavigate(note.id)} />
                    ) : <span key={i} className="text-red-400">{part}</span>;
                }
                if (part.match(/^NCOP-\d+$/)) {
                    return <JiraChip key={i} id={part} />;
                }
                return <span key={i}>{part}</span>;
            })}
        </span>
    );
};

// --- Block Component ---
interface BlockProps {
    block: Block;
    index: number;
    isSelected: boolean;
    notes: Note[];
    updateBlock: (id: string, content: string) => void;
    addBlock: (index: number, type?: Block['type']) => void;
    removeBlock: (id: string) => void;
    focusBlock: (index: number) => void;
    onNavigate: (id: string) => void;
    onSlash: (index: number) => void;
    onWiki: (index: number) => void;
}

const BlockComponent: React.FC<BlockProps> = ({ 
    block, index, isSelected, notes, updateBlock, addBlock, removeBlock, focusBlock, onNavigate, onSlash, onWiki 
}) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (isSelected && textareaRef.current) {
            textareaRef.current.focus();
            // Move cursor to end if needed, but standard focus is fine
        }
    }, [isSelected]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            addBlock(index + 1);
        } else if (e.key === 'Backspace' && block.content === '') {
            e.preventDefault();
            removeBlock(block.id);
            focusBlock(index - 1);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            focusBlock(index - 1);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            focusBlock(index + 1);
        } else if (e.key === '/') {
             onSlash(index);
        } else if (e.key === '[' && block.content.endsWith('[')) {
             // Heuristic for Wiki Link
             onWiki(index);
        }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        updateBlock(block.id, e.target.value);
        // Auto-resize
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
    };

    // Styling based on type
    const baseStyles = "w-full outline-none resize-none bg-transparent transition-colors duration-200";
    let typeStyles = "text-base";
    let containerStyles = "py-1 relative group";

    switch(block.type) {
        case 'h1': typeStyles = "text-3xl font-bold text-slate-900 mt-6 mb-2"; break;
        case 'h2': typeStyles = "text-2xl font-semibold text-slate-800 mt-4 mb-2"; break;
        case 'h3': typeStyles = "text-xl font-medium text-slate-800 mt-2 mb-1"; break;
        case 'code': typeStyles = "font-mono text-sm bg-slate-100 p-3 rounded-md text-slate-800"; break;
        case 'callout': containerStyles += " bg-blue-50 p-4 rounded-lg border border-blue-100 my-2"; break;
        case 'bullet': containerStyles += " pl-6"; break;
        case 'check': containerStyles += " pl-8"; break;
    }

    // Toggle between View and Edit mode
    // We stay in View mode mostly, only switch to Edit if clicked or selected via keyboard
    // Actually, for a seamless feel, we render the Textarea with opacity 0 on top? No.
    // We render Textarea when focused, Div when not.
    
    return (
        <div 
            className={containerStyles} 
            onClick={() => setIsEditing(true)}
        >
            {/* Hover Drag Handle */}
            <div className="absolute left-[-24px] top-1.5 opacity-0 group-hover:opacity-100 text-slate-300 cursor-grab hover:text-slate-500">
                <GripVertical size={16} />
            </div>

            {/* Bullet/Check decorations */}
            {block.type === 'bullet' && (
                <div className="absolute left-2 top-2.5 w-1.5 h-1.5 rounded-full bg-slate-400" />
            )}
            {block.type === 'check' && (
                <div className={`absolute left-1 top-1.5 w-4 h-4 border rounded cursor-pointer flex items-center justify-center ${block.checked ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}`}>
                    {block.checked && <CheckSquare size={10} className="text-white" />}
                </div>
            )}
            {block.type === 'callout' && (
                <div className="absolute left-4 top-4 text-blue-500"><AlertCircle size={20}/></div>
            )}

            {isEditing || isSelected ? (
                <textarea
                    ref={textareaRef}
                    value={block.content}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    onBlur={() => setIsEditing(false)}
                    className={`${baseStyles} ${typeStyles} ${block.type === 'callout' ? 'pl-8' : ''}`}
                    rows={1}
                    placeholder={block.type === 'paragraph' ? "Type '/' for commands" : `Heading ${block.type.replace('h','')}`}
                />
            ) : (
                <div className={`${typeStyles} ${block.type === 'callout' ? 'pl-8' : ''} min-h-[24px]`}>
                   {block.content ? <RichText content={block.content} notes={notes} onNavigate={onNavigate} /> : <span className="text-slate-300 italic">Empty block</span>}
                </div>
            )}
        </div>
    );
};

// --- Menus ---
const SlashMenu: React.FC<{ 
    position: {top: number, left: number}, 
    onSelect: (type: Block['type']) => void,
    onClose: () => void
}> = ({ position, onSelect, onClose }) => {
    const options: {type: Block['type'], icon: any, label: string}[] = [
        { type: 'paragraph', icon: Type, label: 'Text' },
        { type: 'h1', icon: Type, label: 'Heading 1' },
        { type: 'h2', icon: Type, label: 'Heading 2' },
        { type: 'bullet', icon: List, label: 'Bullet List' },
        { type: 'check', icon: CheckSquare, label: 'To-do List' },
        { type: 'code', icon: Code, label: 'Code Block' },
        { type: 'callout', icon: AlertCircle, label: 'Callout' },
    ];

    // Mock navigation
    return (
        <>
            <div className="fixed inset-0 z-10" onClick={onClose} />
            <div 
                className="absolute z-20 w-64 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
                style={{ top: position.top, left: position.left }}
            >
                <div className="p-2">
                    <div className="text-xs font-semibold text-slate-400 px-2 py-1 uppercase">Basic Blocks</div>
                    {options.map(opt => (
                        <button 
                            key={opt.type}
                            onClick={() => onSelect(opt.type)}
                            className="w-full flex items-center gap-3 px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                        >
                            <div className="bg-white border border-slate-200 p-1 rounded shadow-sm text-slate-500">
                                <opt.icon size={14} />
                            </div>
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
};

const WikiMenu: React.FC<{ 
    position: {top: number, left: number}, 
    notes: Note[],
    onSelect: (noteId: string) => void,
    onClose: () => void
}> = ({ position, notes, onSelect, onClose }) => {
    return (
        <>
            <div className="fixed inset-0 z-10" onClick={onClose} />
            <div 
                className="absolute z-20 w-64 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden max-h-64 overflow-y-auto"
                style={{ top: position.top, left: position.left }}
            >
                <div className="p-1">
                    <div className="text-xs font-semibold text-slate-400 px-2 py-1 uppercase">Link to Page</div>
                    {notes.map(note => (
                        <button 
                            key={note.id}
                            onClick={() => onSelect(note.id)}
                            className="w-full flex items-center gap-2 px-2 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-md transition-colors"
                        >
                            <FileText size={14} />
                            <div className="flex-1 text-left truncate">{note.title}</div>
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
};


// --- Main View ---
const KnowledgeBaseView: React.FC<KnowledgeBaseViewProps> = ({ 
    notes, folders, onUpdateNote, onCreateNote, onNavigate, initialNoteId 
}) => {
  const [selectedFolderId, setSelectedFolderId] = useState<string>('a1');
  const [selectedNoteId, setSelectedNoteId] = useState<string>(initialNoteId || 'n1');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Editor State
  const [focusedBlockIndex, setFocusedBlockIndex] = useState<number | null>(null);
  const [slashMenu, setSlashMenu] = useState<{index: number, top: number, left: number} | null>(null);
  const [wikiMenu, setWikiMenu] = useState<{index: number, top: number, left: number} | null>(null);

  // Sync prop changes
  useEffect(() => {
      if (initialNoteId) setSelectedNoteId(initialNoteId);
  }, [initialNoteId]);

  const notesInFolder = notes.filter(n => n.folderId === selectedFolderId);
  const selectedNote = notes.find(n => n.id === selectedNoteId);

  // Editor Actions
  const updateBlock = (blockId: string, content: string) => {
      if (!selectedNote) return;
      const newBlocks = selectedNote.blocks.map(b => b.id === blockId ? { ...b, content } : b);
      onUpdateNote({ ...selectedNote, blocks: newBlocks });
  };

  const addBlock = (index: number, type: Block['type'] = 'paragraph') => {
      if (!selectedNote) return;
      const newBlock: Block = { id: Math.random().toString(36).substr(2, 9), type, content: '' };
      const newBlocks = [...selectedNote.blocks];
      newBlocks.splice(index, 0, newBlock);
      onUpdateNote({ ...selectedNote, blocks: newBlocks });
      setFocusedBlockIndex(index);
  };

  const removeBlock = (blockId: string) => {
      if (!selectedNote) return;
      const newBlocks = selectedNote.blocks.filter(b => b.id !== blockId);
      onUpdateNote({ ...selectedNote, blocks: newBlocks });
  };

  const handleSlashOpen = (index: number) => {
      // Crude positioning for demo
      const el = document.getElementById(`block-${index}`);
      if (el) {
          const rect = el.getBoundingClientRect();
          setSlashMenu({ index, top: rect.bottom + window.scrollY - 100, left: rect.left });
      }
  };
  
  const handleWikiOpen = (index: number) => {
      const el = document.getElementById(`block-${index}`);
      if (el) {
          const rect = el.getBoundingClientRect();
          setWikiMenu({ index, top: rect.bottom + window.scrollY - 100, left: rect.left + 20 });
      }
  };

  // Backlinks Logic
  const backlinks = selectedNote ? notes.filter(n => 
     n.id !== selectedNote.id && n.blocks.some(b => b.content.includes(`[[${selectedNote.id}]]`))
  ) : [];

  return (
    <div className="flex h-full bg-white relative">
      
      {/* Popups */}
      {slashMenu && (
          <SlashMenu 
            position={slashMenu} 
            onClose={() => setSlashMenu(null)}
            onSelect={(type) => {
                const newBlocks = [...selectedNote!.blocks];
                newBlocks[slashMenu.index] = { ...newBlocks[slashMenu.index], type, content: '' }; // clear slash
                onUpdateNote({ ...selectedNote!, blocks: newBlocks });
                setSlashMenu(null);
                setFocusedBlockIndex(slashMenu.index);
            }}
          />
      )}
      {wikiMenu && (
          <WikiMenu 
            position={wikiMenu}
            notes={notes}
            onClose={() => setWikiMenu(null)}
            onSelect={(noteId) => {
                const newBlocks = [...selectedNote!.blocks];
                const block = newBlocks[wikiMenu.index];
                // Replace [[ with [[id]]
                // In a real editor we'd handle cursor position. Here we just append.
                newBlocks[wikiMenu.index] = { ...block, content: block.content.replace(/\[\[$/, `[[${noteId}]] `) };
                onUpdateNote({ ...selectedNote!, blocks: newBlocks });
                setWikiMenu(null);
                setFocusedBlockIndex(wikiMenu.index);
            }}
          />
      )}

      {/* Pane 1: Folders */}
      <div className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-200/50">
           <div className="relative">
             <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
             <input 
               type="text" 
               placeholder="Search..." 
               className="w-full bg-white border border-slate-200 rounded-md py-1.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
             />
           </div>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
            {(['project', 'area', 'resource', 'archive'] as const).map(type => (
                <div key={type} className="mb-4">
                    <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{type}s</h3>
                    {folders.filter(f => f.type === type).map(folder => (
                        <button
                          key={folder.id}
                          onClick={() => setSelectedFolderId(folder.id)}
                          className={`w-full flex items-center px-4 py-1.5 text-sm transition-colors ${
                              selectedFolderId === folder.id 
                              ? 'bg-indigo-50 text-indigo-700 border-r-2 border-indigo-600' 
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                            <span className="mr-2">{getIconForType(folder.type)}</span>
                            <span className="truncate">{folder.name}</span>
                        </button>
                    ))}
                </div>
            ))}
        </div>
      </div>

      {/* Pane 2: Notes List */}
      <div className="w-72 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <span className="text-sm font-semibold text-slate-700">{folders.find(f => f.id === selectedFolderId)?.name}</span>
            <button onClick={onCreateNote} className="text-slate-400 hover:text-indigo-600"><Plus size={16} /></button>
        </div>
        <div className="flex-1 overflow-y-auto">
            {notesInFolder.map(note => (
                <div 
                   key={note.id} 
                   onClick={() => setSelectedNoteId(note.id)}
                   className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 group transition-all ${
                       selectedNoteId === note.id ? 'bg-indigo-50/50' : ''
                   }`}
                >
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{note.icon || '📄'}</span>
                        <h4 className={`text-sm font-medium ${selectedNoteId === note.id ? 'text-indigo-900' : 'text-slate-800'}`}>{note.title}</h4>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 pl-7 text-opacity-80">
                        {note.blocks[0]?.content || "No content"}
                    </p>
                </div>
            ))}
        </div>
      </div>

      {/* Pane 3: The Ultimate Editor */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden">
         {selectedNote ? (
             <>
                {/* Navbar */}
                <div className="h-14 border-b border-slate-100 flex items-center justify-between px-8 bg-white/80 backdrop-blur z-10 sticky top-0">
                    <div className="flex items-center text-xs text-slate-400">
                        <span className="hover:underline cursor-pointer">PARA</span>
                        <ChevronRight size={12} className="mx-1" />
                        <span className="hover:underline cursor-pointer">{folders.find(f => f.id === selectedNote.folderId)?.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-300">Saved</span>
                        <button className="p-1.5 text-slate-400 hover:text-slate-600 rounded hover:bg-slate-100">
                            <MoreHorizontal size={18} />
                        </button>
                    </div>
                </div>
                
                {/* Editor Surface */}
                <div className="flex-1 overflow-y-auto">
                    {/* Cover Image */}
                    {selectedNote.coverImage && (
                        <div className="h-48 w-full relative group">
                            <img src={selectedNote.coverImage} className="w-full h-full object-cover" />
                            <button className="absolute top-4 right-4 bg-black/50 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">Change Cover</button>
                        </div>
                    )}

                    <div className="max-w-3xl mx-auto px-8 py-8 pb-32">
                         {/* Header Controls */}
                         <div className="group flex items-center gap-4 mb-8 -ml-12 relative">
                             <div className="w-12 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                 <Smile size={20} className="text-slate-400 hover:text-slate-600 cursor-pointer" />
                             </div>
                             <div className="text-4xl">{selectedNote.icon || '📄'}</div>
                             <input 
                                value={selectedNote.title}
                                onChange={(e) => onUpdateNote({...selectedNote, title: e.target.value})}
                                className="text-4xl font-bold text-slate-900 placeholder-slate-300 border-none focus:ring-0 focus:outline-none bg-transparent w-full"
                                placeholder="Untitled"
                             />
                         </div>

                         {/* Block List */}
                         <div className="space-y-1">
                             {selectedNote.blocks.map((block, idx) => (
                                 <div key={block.id} id={`block-${idx}`}>
                                    <BlockComponent 
                                        block={block}
                                        index={idx}
                                        isSelected={focusedBlockIndex === idx}
                                        notes={notes}
                                        updateBlock={updateBlock}
                                        addBlock={addBlock}
                                        removeBlock={removeBlock}
                                        focusBlock={setFocusedBlockIndex}
                                        onNavigate={(id) => onNavigate('knowledge', id)}
                                        onSlash={handleSlashOpen}
                                        onWiki={handleWikiOpen}
                                    />
                                 </div>
                             ))}
                             {/* Bottom Click Area */}
                             <div 
                                className="h-32 -mx-8 cursor-text"
                                onClick={() => addBlock(selectedNote.blocks.length)}
                             />
                         </div>

                         {/* Backlinks Section */}
                         {backlinks.length > 0 && (
                             <div className="mt-16 pt-8 border-t border-slate-100">
                                 <h3 className="text-sm font-semibold text-slate-400 mb-4">Linked to this page</h3>
                                 <div className="grid grid-cols-2 gap-4">
                                     {backlinks.map(link => (
                                         <div 
                                            key={link.id}
                                            onClick={() => { setSelectedNoteId(link.id); }}
                                            className="p-3 border border-slate-200 rounded-lg cursor-pointer hover:border-indigo-300 hover:shadow-sm transition-all bg-slate-50"
                                         >
                                             <div className="text-sm font-medium text-slate-700">{link.title}</div>
                                             <div className="text-xs text-slate-400 mt-1">{link.blocks[0]?.content.substring(0, 40)}...</div>
                                         </div>
                                     ))}
                                 </div>
                             </div>
                         )}
                    </div>
                </div>
             </>
         ) : (
             <div className="flex-1 flex items-center justify-center text-slate-300">
                 <p>Select a note</p>
             </div>
         )}
      </div>
    </div>
  );
};

export default KnowledgeBaseView;
