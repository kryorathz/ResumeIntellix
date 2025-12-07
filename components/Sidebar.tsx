
import React from 'react';
import { UserProfile } from '../types';

interface SidebarProps {
  activeTab: 'dashboard' | 'history' | 'settings' | 'shortlist' | 'bulk';
  setActiveTab: (tab: 'dashboard' | 'history' | 'settings' | 'shortlist' | 'bulk') => void;
  userProfile?: UserProfile | null;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userProfile }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
    { id: 'bulk', label: 'Bulk Processing', icon: 'fa-layer-group' },
    { id: 'shortlist', label: 'Shortlisted', icon: 'fa-user-check' },
    { id: 'history', label: 'Archive', icon: 'fa-box-archive' },
    { id: 'settings', label: 'Settings', icon: 'fa-gear' },
  ] as const;

  // Derive initials from name (e.g. Sarah Jenkins -> SJ)
  const getInitials = (name: string) => {
      if (!name) return 'HR';
      const parts = name.trim().split(' ');
      if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const displayName = userProfile?.name || 'Guest User';
  const displayRole = userProfile?.role || 'Viewer';
  const initials = getInitials(displayName);

  return (
    <div className="w-[260px] bg-slate-950 text-slate-300 flex flex-col h-full border-r border-slate-800 shadow-2xl z-50 shrink-0 transition-all duration-300">
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800 bg-slate-950">
        <div className="flex items-center gap-3">
          {/* Custom Logo Composite: Document + User + Gear */}
          <div className="relative w-9 h-10 shrink-0 mt-1">
              {/* Document Outline */}
              <i className="fa-regular fa-file-lines text-white text-3xl absolute top-0 left-0"></i>
              {/* Person Icon (Centered in Doc) */}
              <i className="fa-solid fa-user text-white text-[12px] absolute top-[11px] left-[10px]"></i>
              {/* Gear Icon (Bottom Right Overlay) */}
              <i className="fa-solid fa-gear text-indigo-500 text-lg absolute -bottom-1 -right-1 bg-slate-950 rounded-full border-[3px] border-slate-950"></i>
          </div>
          
          <h1 className="text-xl font-bold tracking-tight text-white ml-1 leading-none">
            Resume<br/>
            <span className="text-indigo-500">IntelliX</span>
          </h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto custom-scrollbar">
        <p className="px-4 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Workspace</p>
        
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group relative ${
                isActive
                  ? 'bg-indigo-600/10 text-indigo-400'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-indigo-500 rounded-r-full"></div>
              )}
              <i className={`fa-solid ${item.icon} w-5 text-center transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}`}></i>
              <span>{item.label}</span>
              
              {/* Optional Badges could go here */}
            </button>
          );
        })}
      </nav>

      {/* Profile / Footer - Dynamic Data */}
      <div className="p-4 border-t border-slate-800 bg-slate-950">
        <div 
          onClick={() => setActiveTab('settings')}
          className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-900 transition-colors cursor-pointer group"
        >
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-inner border border-slate-700">
              {initials}
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-950 rounded-full"></span>
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold text-white truncate group-hover:text-indigo-400 transition-colors">{displayName}</p>
            <p className="text-xs text-slate-500 truncate">{displayRole}</p>
          </div>
          <i className="fa-solid fa-gear text-slate-500 hover:text-indigo-400 transition-colors text-xs"></i>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;