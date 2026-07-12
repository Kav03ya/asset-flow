import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Settings,
  Calendar,
  Wrench,
  ClipboardList,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const { user } = useAuth();
  const role = user?.role;

  // Filter links dynamically based on user role as defined in the rules
  const allLinks = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Asset Manager', 'Department Head', 'Employee'] },
    { to: '/assets', label: 'Assets', icon: Package, roles: ['Admin', 'Asset Manager', 'Department Head', 'Employee'] },
    { to: '/bookings', label: 'Bookings', icon: Calendar, roles: ['Admin', 'Asset Manager', 'Department Head', 'Employee'] },
    { to: '/maintenance', label: 'Maintenance', icon: Wrench, roles: ['Admin', 'Asset Manager', 'Department Head', 'Employee'] },
    { to: '/audits', label: 'Audits', icon: ClipboardList, roles: ['Admin', 'Asset Manager'] },
    { to: '/setup', label: 'Org Setup', icon: Settings, roles: ['Admin'] },
    { to: '/reports', label: 'Reports', icon: BarChart3, roles: ['Admin', 'Asset Manager', 'Department Head'] },
    { to: '/notifications', label: 'Notifications', icon: Bell, roles: ['Admin', 'Asset Manager', 'Department Head', 'Employee'] },
  ];

  // Professional enterprise menu spacing and design system transitions
  const activeClassName = "flex items-center space-x-3 px-3 py-2.5 text-sm font-semibold rounded-lg bg-blue-50 text-brand-primary border-l-4 border-brand-primary";
  const inactiveClassName = "flex items-center space-x-3 px-3 py-2.5 text-sm font-medium rounded-lg text-brand-text-secondary hover:bg-slate-50 hover:text-slate-800 transition-colors duration-100";

  return (
    <aside className={`bg-white border-r border-brand-border fixed lg:sticky top-16 left-0 h-[calc(100vh-16px)] z-20 flex flex-col justify-between transition-all duration-200 ${isOpen ? 'w-64' : 'w-16'} overflow-x-hidden shrink-0`}>
      {/* Upper Navigation section */}
      <div className="flex-1 py-4 px-3 space-y-1">
        {allLinks.map((link) => {
          if (!link.roles.includes(role || '')) return null;

          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? activeClassName : inactiveClassName)}
              title={link.label}
            >
              <link.icon className="w-5 h-5 shrink-0" />
              {isOpen && <span className="truncate">{link.label}</span>}
            </NavLink>
          );
        })}
      </div>

      {/* Footer trigger to collapse sidebar */}
      <div className="p-3 border-t border-brand-border hidden lg:block">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="w-full flex items-center justify-center p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-md"
        >
          {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </Button>
      </div>
    </aside>
  );
};
