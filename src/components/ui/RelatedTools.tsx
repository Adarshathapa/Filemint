import React from 'react';
import { TOOLS } from '../../constants';
import { ToolItem } from '../../types';
import { Icon } from './Icon';

const RELATED_MAP: Record<string, string[]> = {
  'merge-pdf': ['split-pdf', 'compress-pdf', 'rotate-pages'],
  'compress-pdf': ['merge-pdf', 'split-pdf', 'pdf-doc'],
  'split-pdf': ['merge-pdf', 'compress-pdf', 'rotate-pages'],
  'rotate-pages': ['merge-pdf', 'split-pdf', 'compress-pdf'],
  'text-pdf': ['pdf-text', 'merge-pdf'],
  'pdf-text': ['text-pdf', 'doc-pdf', 'scanner'],
  'doc-pdf': ['pdf-doc', 'merge-pdf'],
  'pdf-doc': ['doc-pdf', 'compress-pdf'],
  'scanner': ['merge-pdf', 'pdf-text', 'compress-pdf'],
  'bg-remover': ['compress-img', 'resize-img', 'crop-rotate'],
  'compress-img': ['resize-img', 'crop-rotate', 'bg-remover'],
  'resize-img': ['compress-img', 'crop-rotate', 'bg-remover'],
  'crop-rotate': ['resize-img', 'compress-img', 'bg-remover'],
  'signature-gen': ['resize-img', 'compress-img', 'scanner', 'merge-pdf'],
};

interface RelatedToolsProps {
  currentToolId: string;
  onToolSelect: (tool: ToolItem) => void;
}

export const RelatedTools: React.FC<RelatedToolsProps> = ({ currentToolId, onToolSelect }) => {
  const relatedIds = RELATED_MAP[currentToolId] || [];
  
  if (relatedIds.length === 0) return null;

  const relatedTools = relatedIds
    .map(id => TOOLS.find(t => t.id === id))
    .filter(Boolean) as ToolItem[];

  if (relatedTools.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-gray-100 dark:border-slate-800 animate-in fade-in duration-300">
      <h3 className="text-[16px] font-bold text-gray-900 dark:text-white mb-1 px-1">Related Tools</h3>
      <p className="text-[13px] text-gray-500 dark:text-gray-400 mb-4 px-1">You may also need</p>
      
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {relatedTools.map(tool => (
          <button
            key={tool.id}
            onClick={() => onToolSelect(tool)}
            className="flex items-center p-3 sm:p-4 bg-white dark:bg-slate-800 rounded-[16px] shadow-sm border border-gray-100 dark:border-slate-700/60 hover:shadow-md hover:scale-[1.02] active:scale-[0.96] transition-all text-left group"
          >
            <div className="w-[42px] h-[42px] min-w-[42px] rounded-full bg-gradient-to-br from-brand-pink to-[#FF8A3D] flex items-center justify-center text-white shadow-sm mr-3">
              <Icon name={tool.iconName} size={20} />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-[13px] font-bold text-gray-800 dark:text-gray-200 leading-tight line-clamp-2">
                {tool.name}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
