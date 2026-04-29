import React, { useRef, useState, useEffect, useCallback } from 'react';
import { MdHome, MdApps, MdHistory, MdSettings, MdFolder } from 'react-icons/md';
import { motion, AnimatePresence } from 'motion/react';
import { TabType } from '../../types';
import { InstallPrompt } from './InstallPrompt';

interface LayoutProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ activeTab, onTabChange, children }) => {
  const [isNavVisible, setIsNavVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleScroll = useCallback((e: React.UIEvent<HTMLElement>) => {
    const currentScrollY = e.currentTarget.scrollTop;
    const diff = currentScrollY - lastScrollY;
    
    if (diff > 5) {
      // scroll down -> hide
      setIsNavVisible(false);
    } else if (diff < -5 || currentScrollY <= 10) {
      // scroll up -> show
      setIsNavVisible(true);
    }
    
    setLastScrollY(currentScrollY);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      setIsNavVisible(true);
    }, 200);
  }, [lastScrollY]);

  // Handle active tab change to reset visibility
  useEffect(() => {
    setIsNavVisible(true);
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto bg-bg-light dark:bg-slate-950 relative shadow-2xl overflow-hidden transition-colors duration-300">
      
      {/* Install Prompt Overlay */}
      <InstallPrompt />

      {/* Main Content Area */}
      <main 
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overflow-x-hidden relative pb-[110px] pt-2 border-x border-gray-100/50 dark:border-slate-800/50 scroll-smooth"
      >
        {children}
      </main>

      {/* Floating Bottom Navigation */}
      <AnimatePresence>
        {isNavVisible && (
          <motion.div 
            initial={{ y: 120, opacity: 0 }}
            animate={{ 
              y: 0, 
              opacity: 1,
              transition: {
                type: 'spring',
                stiffness: 300,
                damping: 25,
                mass: 1,
                duration: 0.3
              }
            }}
            exit={{ 
              y: 120, 
              opacity: 0,
              transition: {
                ease: 'easeIn',
                duration: 0.25
              }
            }}
            className="absolute bottom-4 left-4 right-4 z-50 pointer-events-auto"
          >
            <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-[16px] rounded-[32px] shadow-[0_8px_32px_-8px_rgba(0,0,0,0.12)] border border-white/60 dark:border-slate-800 pointer-events-none" />
            <nav className="relative flex items-center justify-around h-[82px] px-2 shadow-sm rounded-[32px]">
              <NavItem 
                icon={<MdHome />} 
                label="Home" 
                isActive={activeTab === 'home'} 
                onClick={() => onTabChange('home')} 
              />
              <NavItem 
                icon={<MdApps />} 
                label="Tools" 
                isActive={activeTab === 'tools'} 
                onClick={() => onTabChange('tools')} 
              />
              <NavItem 
                icon={<MdFolder />} 
                label="Files" 
                isActive={activeTab === 'files'} 
                onClick={() => onTabChange('files')} 
              />
              <NavItem 
                icon={<MdSettings />} 
                label="Settings" 
                isActive={activeTab === 'settings'} 
                onClick={() => onTabChange('settings')} 
              />
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center flex-1 h-full gap-1 group outline-none`}
    >
      <div 
        className={`flex items-center justify-center rounded-full transition-all duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)]
          ${isActive 
            ? 'w-[46px] h-[46px] bg-gradient-to-br from-[#FF2D8D] to-[#FF8A3D] text-white shadow-[0_4px_16px_rgba(255,45,141,0.35)] scale-110 -translate-y-[2px]' 
            : 'w-[40px] h-[40px] text-[#9CA3AF] group-active:scale-95 group-hover:text-gray-500 scale-100'
          }
        `}
      >
        {React.cloneElement(icon as React.ReactElement<any>, {
          className: isActive ? 'w-[24px] h-[24px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.1)]' : 'w-[28px] h-[28px]'
        })}
      </div>
      <span 
        className={`transition-all duration-300 ease-out z-10
          ${isActive 
            ? 'text-[12px] font-bold text-gray-900 dark:text-white translate-y-0.5' 
            : 'text-[12px] font-medium text-[#9CA3AF] group-hover:text-gray-500 dark:group-hover:text-gray-300'
          }`}
      >
        {label}
      </span>
      
      {/* Animated tiny indicator dot */}
      <div 
        className={`absolute bottom-[-2px] w-[5px] h-[3px] rounded-full bg-gradient-to-r from-[#FF2D8D] to-[#FF8A3D] transition-all duration-300 ease-out
          ${isActive ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-50 translate-y-1'}
        `}
      />
    </button>
  );
};
