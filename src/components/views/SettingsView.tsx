import React, { useState } from 'react';
import { MdLightMode, MdDarkMode, MdDelete, MdStars, MdInfo, MdEdit, MdInstallMobile } from 'react-icons/md';
import { useSettings } from '../../hooks/useSettings';
import { usePWA } from '../../hooks/usePWA';

export const SettingsView: React.FC = () => {
  const { userName, saveUserName, logout, isDarkMode, toggleDarkMode } = useSettings();
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState(userName || '');
  const { isInstallable, isInstalled, installPWA } = usePWA();

  const handleSaveName = () => {
    if (editNameValue.trim()) {
      saveUserName(editNameValue.trim());
      setIsEditingName(false);
    }
  };

  return (
    <div className="flex flex-col p-4 gap-4 animate-in fade-in slide-in-from-bottom-2 duration-400">
      
      <div className="px-0.5 mt-2 mb-3">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white leading-tight mb-1">Settings</h1>
        <p className="text-gray-500 font-medium text-[15px]">Customize your experience.</p>
      </div>

      <div className="flex flex-col gap-[14px]">
        
        {/* Profile Card */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] p-5 rounded-[28px] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.06)] border border-white dark:border-slate-700 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-[52px] h-[52px] rounded-full bg-gradient-to-br from-[#FF2D8D] to-[#FF8A3D] flex items-center justify-center border-2 border-white dark:border-slate-800 shadow-sm overflow-hidden flex-shrink-0">
                 <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${userName || 'Guest'}&backgroundColor=transparent`} alt="Profile" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      value={editNameValue} 
                      onChange={(e) => setEditNameValue(e.target.value)}
                      placeholder="Your Name"
                      className="bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 px-3 py-1 rounded-lg text-[15px] font-bold text-gray-900 dark:text-white w-[140px] focus:outline-none focus:ring-2 focus:ring-brand-pink/30"
                      autoFocus
                    />
                    <button onClick={handleSaveName} className="text-brand-pink font-bold text-sm">Save</button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-[18px] font-bold text-gray-900 dark:text-white truncate flex items-center gap-2">
                      {userName || 'Guest User'}
                      <button onClick={() => setIsEditingName(true)} className="text-gray-400 hover:text-brand-pink transition-colors">
                        <MdEdit className="w-4 h-4" />
                      </button>
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-[14px] font-medium mt-0.5">{userName ? 'Signed in' : 'Not signed in'}</p>
                  </>
                )}
              </div>
            </div>
          </div>
          {userName && (
             <button onClick={logout} className="bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 py-2.5 rounded-xl font-bold text-[14px] hover:bg-gray-200 dark:hover:bg-slate-600 active:scale-[0.98] transition-all">
               Sign Out
             </button>
          )}
        </div>

        {/* Dark Mode Toggle */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] p-4 py-5 rounded-[28px] flex items-center justify-between shadow-[0_8px_20px_-8px_rgba(0,0,0,0.06)] border border-white dark:border-slate-700 cursor-pointer" onClick={toggleDarkMode}>
          <div className="flex items-center gap-4">
            <div className="w-[48px] h-[48px] rounded-full bg-gradient-to-br from-[#FF2D8D] to-[#FF8A3D] flex items-center justify-center text-white flex-shrink-0 shadow-[0_4px_12px_rgba(255,45,141,0.25),inset_0_2px_4px_rgba(255,255,255,0.3)]">
              {isDarkMode ? <MdDarkMode className="w-[24px] h-[24px] drop-shadow-[0_2px_2px_rgba(0,0,0,0.1)]" /> : <MdLightMode className="w-[24px] h-[24px] drop-shadow-[0_2px_2px_rgba(0,0,0,0.1)]" />}
            </div>
            <div>
              <h3 className="text-[17px] font-bold text-gray-900 dark:text-white leading-tight mb-0.5">Dark mode</h3>
              <p className="text-[14px] font-medium text-gray-500">Easier on the eyes at night</p>
            </div>
          </div>
          <div className="pr-2">
            <div className={`w-[46px] h-[26px] rounded-full relative transition-colors duration-300 ${isDarkMode ? 'bg-[#FF2D8D]' : 'bg-[#F2EBED] dark:bg-slate-600'}`}>
              <div className={`absolute top-[3px] w-5 h-5 bg-white rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-transform duration-300 ${isDarkMode ? 'translate-x-[23px]' : 'translate-x-[3px]'}`} />
            </div>
          </div>
        </div>

        {/* Clear History */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] p-4 py-5 rounded-[28px] flex items-center justify-between shadow-[0_8px_20px_-8px_rgba(0,0,0,0.06)] border border-white dark:border-slate-700">
          <div className="flex items-center gap-4">
            <div className="w-[48px] h-[48px] rounded-full bg-gradient-to-br from-[#FF2D8D] to-[#FF8A3D] flex items-center justify-center text-white flex-shrink-0 shadow-[0_4px_12px_rgba(255,45,141,0.25),inset_0_2px_4px_rgba(255,255,255,0.3)]">
              <MdDelete className="w-[24px] h-[24px] drop-shadow-[0_2px_2px_rgba(0,0,0,0.1)]" />
            </div>
            <div>
              <h3 className="text-[17px] font-bold text-gray-900 dark:text-white leading-tight mb-0.5">Clear history</h3>
              <p className="text-[14px] font-medium text-gray-500">Remove all recent files</p>
            </div>
          </div>
          <button className="px-5 py-2.5 bg-[#FFF0F0] dark:bg-red-500/10 text-[#FF2D8D] font-bold text-[14px] rounded-full mr-2">
            Clear
          </button>
        </div>

        {/* Install App */}
        {(isInstallable || isInstalled) && (
          <div 
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] p-4 py-5 rounded-[28px] flex items-center justify-between shadow-[0_8px_20px_-8px_rgba(0,0,0,0.06)] border border-white dark:border-slate-700 cursor-pointer" 
            onClick={isInstallable ? installPWA : undefined}
          >
            <div className="flex items-center gap-4">
              <div className="w-[48px] h-[48px] rounded-full bg-gradient-to-br from-[#FF2D8D] to-[#FF8A3D] flex items-center justify-center text-white flex-shrink-0 shadow-[0_4px_12px_rgba(255,45,141,0.25),inset_0_2px_4px_rgba(255,255,255,0.3)]">
                <MdInstallMobile className="w-[24px] h-[24px] drop-shadow-[0_2px_2px_rgba(0,0,0,0.1)]" />
              </div>
              <div>
                <h3 className="text-[17px] font-bold text-gray-900 dark:text-white leading-tight mb-0.5">Install App</h3>
                <p className="text-[14px] font-medium text-gray-500">{isInstalled ? 'Installed on device' : 'Add to home screen'}</p>
              </div>
            </div>
            {isInstallable && (
              <button className="px-5 py-2.5 bg-[#FF2D8D] text-white font-bold text-[14px] rounded-full mr-2 hover:bg-[#ff157b] transition-colors shadow-sm">
                Install
              </button>
            )}
          </div>
        )}

        {/* Premium Upgrade */}
        <div className="bg-gradient-to-br from-[#FF2D8D] to-[#FF6B3B] rounded-[32px] p-6 text-white shadow-[0_12px_24px_-8px_rgba(255,45,141,0.3)] relative overflow-hidden mt-1">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
          
          <div className="relative z-10 flex flex-col items-start gap-3">
            <div className="flex items-center gap-1.5 text-white/90 text-[13px] font-semibold tracking-wide">
              <MdStars className="w-[18px] h-[18px]" /> FileMint Premium
            </div>
            
            <h2 className="text-[28px] font-bold leading-[1.1]">Unlock everything</h2>
            
            <p className="text-white/90 text-[15px] font-medium leading-relaxed mb-1 pr-4">
              Remove ads, unlimited usage, faster processing, advanced tools.
            </p>
            
            <button className="bg-white text-gray-900 px-6 py-3 rounded-full font-bold text-[15px] shadow-sm hover:scale-[1.03] active:scale-[0.97] transition-transform mt-2 duration-300 ease-out">
              Upgrade
            </button>
          </div>
        </div>

        {/* About */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] p-4 py-5 rounded-[28px] flex items-center gap-4 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.06)] border border-white dark:border-slate-700 mt-1 mb-8">
          <div className="w-[48px] h-[48px] rounded-full bg-gradient-to-br from-[#FF2D8D] to-[#FF8A3D] flex items-center justify-center text-white flex-shrink-0 shadow-[0_4px_12px_rgba(255,45,141,0.25),inset_0_2px_4px_rgba(255,255,255,0.3)]">
            <MdInfo className="w-[24px] h-[24px] drop-shadow-[0_2px_2px_rgba(0,0,0,0.1)]" />
          </div>
          <div>
            <h3 className="text-[17px] font-bold text-gray-900 dark:text-white leading-tight mb-0.5">About</h3>
            <p className="text-[14px] font-medium text-gray-500">FileMint v1.0 · MVP</p>
          </div>
        </div>

      </div>
    </div>
  );
};
