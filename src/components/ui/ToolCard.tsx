import React from 'react';
import { Icon } from './Icon';
import { ToolItem } from '../../types';

interface ToolCardProps {
  tool: ToolItem;
  onClick: () => void;
  size?: 'normal' | 'large';
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, onClick, size = 'normal' }) => {
  const isLarge = size === 'large';
  return (
    <button 
      onClick={onClick}
      className={`bg-white dark:bg-slate-800 p-5 rounded-[24px] border border-gray-100 dark:border-slate-700 shadow-[0_4px_20px_rgba(0,0,0,0.03)] text-left flex flex-col relative overflow-hidden transition-all duration-300 ease-out hover:shadow-[0_12px_28px_rgba(0,0,0,0.06)] hover:-translate-y-1 active:scale-[0.96] group ${isLarge ? 'w-[240px] h-[160px] flex-shrink-0' : 'w-full h-[142px]'} justify-between`}
    >
      <div className="flex justify-between items-start w-full">
        <div className={`w-[48px] h-[48px] rounded-full bg-gradient-to-br from-brand-pink to-[#FF6B3B] flex items-center justify-center text-white shadow-[0_4px_12px_rgba(255,45,141,0.2),inset_0_2px_4px_rgba(255,255,255,0.3)] group-hover:scale-110 transition-transform duration-300`}>
          <Icon name={tool.iconName} size={24} className="drop-shadow-md" />
        </div>
        {tool.status === 'soon' && (
          <span className="bg-brand-pink/10 text-brand-pink text-[10px] px-2.5 py-1 rounded-full font-bold tracking-wide uppercase mt-1">Soon</span>
        )}
      </div>
      <div>
        <h3 className={`font-bold text-gray-900 dark:text-gray-100 leading-tight mb-1 ${isLarge ? 'text-[17px]' : 'text-[15px]'}`}>{tool.name}</h3>
        <p className={`text-gray-500 dark:text-gray-400 leading-snug font-medium line-clamp-2 ${isLarge ? 'text-[13px]' : 'text-[12px]'}`}>{tool.description}</p>
      </div>
    </button>
  );
};
