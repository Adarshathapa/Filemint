import React, { useState } from 'react';
import { TOOLS } from '../../constants';
import { ToolCard } from '../ui/ToolCard';
import { ToolItem } from '../../types';

type CategoryFilter = 'all' | 'pdf' | 'image' | 'conversion' | 'scan_files';

export const ToolsView: React.FC<{ onToolClick: (tool: ToolItem) => void }> = ({ onToolClick }) => {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');

  const filteredTools = TOOLS.filter(
    tool => activeFilter === 'all' || tool.category === activeFilter
  );

  return (
    <div className="flex flex-col p-4 gap-5 animate-in fade-in slide-in-from-bottom-2 duration-400">
      
      <div className="px-1 mt-2">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100 mb-1">All Tools</h1>
        <p className="text-gray-500 dark:text-gray-400 font-medium">Pick a tool to get started.</p>
      </div>

      {/* Categories Horizontal Scroll */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
        <FilterChip 
          label="All" 
          isActive={activeFilter === 'all'} 
          onClick={() => setActiveFilter('all')} 
        />
        <FilterChip 
          label="PDF Tools" 
          isActive={activeFilter === 'pdf'} 
          onClick={() => setActiveFilter('pdf')} 
        />
        <FilterChip 
          label="Image Tools" 
          isActive={activeFilter === 'image'} 
          onClick={() => setActiveFilter('image')} 
        />
        <FilterChip 
          label="Conversion" 
          isActive={activeFilter === 'conversion'} 
          onClick={() => setActiveFilter('conversion')} 
        />
        <FilterChip 
          label="Scan & Files" 
          isActive={activeFilter === 'scan_files'} 
          onClick={() => setActiveFilter('scan_files')} 
        />
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-2 gap-3">
        {filteredTools.map(tool => (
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

const FilterChip: React.FC<{ label: string; isActive: boolean; onClick: () => void }> = ({ label, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border shadow-sm ${
        isActive 
          ? 'bg-gradient-to-r from-brand-pink to-brand-orange text-white border-transparent' 
          : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-gray-200 hover:bg-gray-50 dark:bg-slate-900 hover:border-gray-300'
      }`}
    >
      {label}
    </button>
  );
};

