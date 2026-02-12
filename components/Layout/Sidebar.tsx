
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Calendar, LayoutGrid, BarChart3, Settings, LogOut, X, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { UserRole } from '../../types.ts';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { to: '/', icon: Calendar, label: '日視圖', roles: [UserRole.ADMIN, UserRole.STAFF, UserRole.THERAPIST] },
    { to: '/week', icon: LayoutGrid, label: '週視圖', roles: [UserRole.ADMIN, UserRole.STAFF, UserRole.THERAPIST] },
    { to: '/reports', icon: BarChart3, label: '報表薪資', roles: [UserRole.ADMIN, UserRole.STAFF] },
    { to: '/settings', icon: Settings, label: '系統設定', roles: [UserRole.ADMIN] },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(user?.role || UserRole.THERAPIST));

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 w-72 glass border-r border-white/40 z-50 transition-transform duration-300 transform
        lg:relative lg:translate-x-0 rounded-r-clinic
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cheer-yellow flex items-center justify-center shadow-lg shadow-cheer-yellow/50">
                <span className="text-xl font-bold text-cheer-dark">佳</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-cheer-dark">佳樂診所</h1>
            </div>
            <button onClick={onClose} className="lg:hidden p-2 hover:bg-black/5 rounded-full">
              <X size={24} />
            </button>
          </div>

          <nav className="flex-1 space-y-2">
            {filteredItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => onClose()}
                className={({ isActive }) => `
                  flex items-center gap-4 px-6 py-4 rounded-card transition-all duration-200
                  ${isActive 
                    ? 'bg-cheer-yellow text-cheer-dark shadow-xl shadow-cheer-yellow/20 font-bold scale-105' 
                    : 'text-gray-500 hover:bg-white/50 hover:text-cheer-dark'}
                `}
              >
                <item.icon size={22} />
                <span className="text-lg">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-gray-200/50">
            <div className="flex items-center gap-3 mb-6 px-2">
              <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center">
                <Users size={20} className="text-cheer-orange" />
              </div>
              <div>
                <p className="text-sm font-bold text-cheer-dark">{user?.displayName}</p>
                <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="flex items-center gap-4 px-6 py-4 w-full text-red-500 hover:bg-red-50 rounded-card transition-colors"
            >
              <LogOut size={22} />
              <span className="text-lg font-medium">登出系統</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
