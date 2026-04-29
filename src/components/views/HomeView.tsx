import React, { useState } from 'react';
import { MdSearch, MdMic, MdSettings } from 'react-icons/md';
import { POPULAR_TOOLS, TOOLS } from '../../constants';
import { ToolCard } from '../ui/ToolCard';
import { Icon } from '../ui/Icon';
import { ToolItem } from '../../types';
import { useSettings } from '../../hooks/useSettings';

const HorizontalToolSection: React.FC<{ title: string, subtitle?: string, tools: ToolItem[], onToolClick: (tool: ToolItem) => void }> = ({ title, subtitle, tools, onToolClick }) => {
  if (tools.length === 0) return null;
  return (
    <div className="mb-2 w-full max-w-full overflow-hidden">
      <div className="flex flex-col mb-4 px-1">
        <h2 className="text-[20px] font-bold text-gray-900 dark:text-white tracking-tight leading-tight">{title}</h2>
        {subtitle && <p className="text-[13px] font-medium text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex gap-4 overflow-x-auto pb-4 pt-1 px-1 -mx-1 snap-x scrollbar-hide">
        {tools.map(tool => (
          <div key={tool.id} className="snap-start flex-shrink-0">
            <ToolCard 
              tool={tool} 
              size="large"
              onClick={() => onToolClick(tool)} 
            />
          </div>
        ))}
      </div>
    </div>
  );
};

const ToolSection: React.FC<{ title: string, tools: ToolItem[], onToolClick: (tool: ToolItem) => void }> = ({ title, tools, onToolClick }) => {
  if (tools.length === 0) return null;
  return (
    <div className="mb-2">
      <div className="flex items-center justify-between mb-4 px-1">
        <h2 className="text-[18px] font-bold text-gray-900 dark:text-white tracking-tight">{title}</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 px-1">
        {tools.map(tool => (
          <ToolCard 
            key={tool.id} 
            tool={tool} 
            onClick={() => onToolClick(tool)} 
          />
        ))}
      </div>
    </div>
  );
};

export const HomeView: React.FC<{ onToolClick: (tool: ToolItem) => void }> = ({ onToolClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { userName } = useSettings();

  const filteredTools = TOOLS.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isSearching = searchQuery.length > 0;

  // Quick Tools: simple one-tap actions
  const quickToolMap = [
    { id: 'scanner', shortName: 'Scan Docs' },
    { id: 'bg-remover', shortName: 'Remove Background' },
    { id: 'signature-gen', shortName: 'Signature Generator' },
    { id: 'compress-pdf', shortName: 'Compress Files' }
  ];
  const quickTools = quickToolMap.map(q => ({ tool: TOOLS.find(t => t.id === q.id), shortName: q.shortName })).filter(q => q.tool) as { tool: ToolItem, shortName: string }[];
  const quickToolIds = quickToolMap.map(q => q.id);

  // Popular Tools: the really common ones
  const popularToolsIds = ['merge-pdf', 'split-pdf', 'compress-img', 'resize-img'];
  const popularTools = isSearching ? filteredTools : TOOLS.filter(t => popularToolsIds.includes(t.id));
  
  // Category tools (exclude if it's already in popular or quick tools to minimize duplication as requested)
  const usedToolIds = [...quickToolIds, ...popularToolsIds];
  
  const pdfTools = isSearching ? [] : TOOLS.filter(t => t.category === 'pdf' && !usedToolIds.includes(t.id));
  const imageTools = isSearching ? [] : TOOLS.filter(t => t.category === 'image' && !usedToolIds.includes(t.id));
  const conversionTools = isSearching ? [] : TOOLS.filter(t => t.category === 'conversion' && !usedToolIds.includes(t.id));
  const scanTools = isSearching ? [] : TOOLS.filter(t => t.category === 'scan_files' && !usedToolIds.includes(t.id));

  return (
    <div className="flex flex-col p-4 gap-6 animate-in fade-in duration-500 overflow-x-hidden">
      
      {!isSearching && (
        <div className="flex items-center justify-between px-1 mt-2 mb-2">
          <div className="flex flex-col">
            <h1 className="text-[26px] font-bold text-gray-900 dark:text-white tracking-tight leading-none mb-1">
              Hi, {userName || 'Adarsh'} <span className="inline-block animate-wave origin-bottom-right">👋</span>
            </h1>
            <p className="text-gray-500 dark:text-gray-400 font-medium text-[15px]">What do you want to do today?</p>
          </div>
          <button className="w-12 h-12 rounded-full flex items-center justify-center border-[2px] border-white dark:border-slate-800 shadow-sm hover:scale-105 active:scale-95 transition-all bg-gradient-to-br from-brand-pink to-[#FF6B3B] flex-shrink-0">
            <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${userName || 'Adarsh'}&backgroundColor=transparent`} alt="Profile" className="w-full h-full object-cover rounded-full" />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative group px-1">
        <div className="absolute inset-y-0 left-[24px] flex items-center pointer-events-none">
          <MdSearch className="w-[22px] h-[22px] text-gray-400 group-focus-within:text-brand-pink transition-colors" />
        </div>
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search for tools..." 
          className="w-full bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 placeholder-gray-400 text-gray-900 dark:text-white rounded-[24px] py-[16px] pl-[54px] pr-[54px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] focus:outline-none focus:ring-2 focus:ring-brand-pink/20 focus:border-brand-pink/40 font-medium text-[16px] transition-all"
        />
        <div className="absolute inset-y-0 right-[20px] flex items-center">
          <button className="p-2 text-gray-400 hover:text-brand-pink focus:text-brand-pink transition-colors rounded-full hover:bg-brand-pink/10 active:scale-95">
            <MdMic className="w-[20px] h-[20px]" />
          </button>
        </div>
      </div>

      {!isSearching && (
        <div className="bg-white dark:bg-slate-800 rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100 dark:border-slate-700 mx-1">
          <h2 className="text-[16px] font-bold text-gray-900 dark:text-white tracking-tight mb-5 px-1">Quick Actions</h2>
          <div className="flex justify-between items-start gap-2">
            {quickTools.map(({ tool, shortName }) => (
              <button 
                key={tool.id}
                onClick={() => onToolClick(tool)}
                className="flex flex-col items-center gap-3 flex-1 group hover:scale-[1.02] active:scale-[0.96] transition-all"
              >
                <div className="w-[52px] h-[52px] rounded-full bg-gradient-to-br from-brand-pink to-[#FF8A3D] flex items-center justify-center text-white shadow-[0_8px_16px_-6px_rgba(255,45,141,0.3)] group-hover:shadow-[0_12px_20px_-6px_rgba(255,45,141,0.4)] transition-all">
                  <Icon name={tool.iconName} size={24} className="drop-shadow-sm" />
                </div>
                <span className="text-[12px] font-bold text-gray-700 dark:text-gray-300 leading-tight text-center max-w-[80px]">
                  {shortName}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sections */}
      <div className="flex flex-col gap-6">
        {isSearching ? (
          <ToolSection title="Search Results" tools={filteredTools} onToolClick={onToolClick} />
        ) : (
          <>
            <HorizontalToolSection 
              title="Most Popular" 
              subtitle="The tools people use every day."
              tools={popularTools} 
              onToolClick={onToolClick} 
            />
            <ToolSection title="PDF Tools" tools={pdfTools} onToolClick={onToolClick} />
            <ToolSection title="Image Tools" tools={imageTools} onToolClick={onToolClick} />
            <ToolSection title="Conversion" tools={conversionTools} onToolClick={onToolClick} />
            <ToolSection title="Scan & Files" tools={scanTools} onToolClick={onToolClick} />
          </>
        )}
      </div>
      
    </div>
  );
};

