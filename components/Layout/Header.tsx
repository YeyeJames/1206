
import React, { useState, useEffect } from 'react';
import { Menu, Cloud, RefreshCw } from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'error'>('synced');
  const [lastSynced, setLastSynced] = useState<Date>(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setSyncStatus('syncing');
      setTimeout(() => {
        setSyncStatus('synced');
        setLastSynced(new Date());
      }, 2000);
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-20 glass border-b border-white/40 flex items-center justify-between px-6 lg:px-12 z-30 flex-shrink-0">
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-white/50 rounded-full transition-colors"
        >
          <Menu size={24} />
        </button>
        <h2 className="text-xl font-bold text-cheer-dark hidden md:block">工作管理面板</h2>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 px-4 py-2 bg-white/50 rounded-full border border-white shadow-sm">
          <div className={`w-2.5 h-2.5 rounded-full ${
            syncStatus === 'synced' ? 'bg-green-400' : 
            syncStatus === 'syncing' ? 'bg-cheer-yellow animate-pulse' : 'bg-red-400'
          }`} />
          <span className="text-sm font-medium text-gray-600">
            {syncStatus === 'syncing' ? '同步中...' : `雲端已同步 (${lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`}
          </span>
          {syncStatus === 'synced' && <Cloud size={16} className="text-blue-400" />}
          {syncStatus === 'syncing' && <RefreshCw size={16} className="text-cheer-orange animate-spin" />}
        </div>
      </div>
    </header>
  );
};

export default Header;
