import React from 'react';
import { Bell, Search, User, Menu, Clipboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

interface NavbarProps {
  onToggleSidebar: () => void;
  notificationsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, notificationsCount = 3 }) => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 border-b border-brand-border bg-white sticky top-0 z-30 px-6 flex items-center justify-between">
      {/* Left side: Menu button & Logo */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" onClick={onToggleSidebar} className="lg:hidden p-1.5 text-slate-500 hover:bg-slate-100">
          <Menu className="w-5 h-5" />
        </Button>
        <div className="flex items-center space-x-2">
          <div className="bg-brand-primary p-1.5 rounded-lg text-white">
            <Clipboard className="w-4 h-4" />
          </div>
          <span className="font-bold text-base tracking-tight text-brand-text-primary">
            Asset<span className="text-brand-primary">Flow</span>
          </span>
        </div>
      </div>

      {/* Middle: Enterprise Search bar */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-8 relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3" />
        <input
          type="text"
          placeholder="Search assets, audits, booking schedules..."
          className="w-full h-9 bg-brand-secondary-bg border border-brand-border rounded-enterprise pl-10 pr-4 text-sm focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all duration-150 placeholder:text-slate-400"
        />
      </div>

      {/* Right side: Notifications + Profile + Logout */}
      <div className="flex items-center space-x-4">
        {/* Notifications Icon */}
        <button className="p-1.5 text-slate-500 hover:text-slate-800 relative rounded-full hover:bg-slate-100 transition-colors">
          <Bell className="w-5 h-5" />
          {notificationsCount > 0 && (
            <span className="absolute top-1 right-1 bg-brand-danger text-[10px] font-bold text-white w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
              {notificationsCount}
            </span>
          )}
        </button>

        {/* User profile details and Logout */}
        <div className="flex items-center space-x-3 border-l border-brand-border pl-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-brand-primary-bgLight flex items-center justify-center text-xs font-bold text-brand-primary border border-brand-primary-bgLight">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('') : <User className="w-4 h-4" />}
            </div>
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-semibold leading-tight text-brand-text-primary">{user?.name}</span>
              <span className="text-[10px] text-brand-text-secondary leading-none">{user?.role}</span>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={logout} 
            className="text-xs text-brand-danger hover:bg-red-50 px-2 py-1 font-semibold"
          >
            Log Out
          </Button>
        </div>
      </div>
    </header>
  );
};
