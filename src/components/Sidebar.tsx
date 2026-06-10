import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  LayoutDashboard, 
  ReceiptText, 
  LineChart, 
  Calendar, 
  BellRing, 
  LogOut, 
  Sun, 
  Moon, 
  ChevronLeft, 
  ChevronRight,
  Wallet,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { id: 'overview', name: 'Overview', icon: LayoutDashboard },
    { id: 'expenses', name: 'Transactions', icon: ReceiptText },
    { id: 'analytics', name: 'Analytics Insights', icon: LineChart },
    { id: 'calendar', name: 'Calendar Ledger', icon: Calendar },
    { id: 'reminders', name: 'Alert Reminders', icon: BellRing },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between py-6">
      <div className="px-4">
        {/* Header / Logo */}
        <div className={`flex items-center gap-3 mb-8 px-2 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20">
            <Wallet className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <span className="font-bold text-lg bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
              SmartSpend
            </span>
          )}
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileOpen(false);
                }}
                className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-300 w-full ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/15 to-indigo-600/15 border-l-2 border-cyan-500 text-cyan-400 font-bold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/20 border-l-2 border-transparent'
                } ${isCollapsed ? 'justify-center' : ''}`}
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                {!isCollapsed && <span>{item.name}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 flex flex-col gap-4">
        {/* Theme Toggle inside Sidebar */}
        <button
          onClick={toggleTheme}
          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-slate-100 hover:bg-slate-800/20 transition-all duration-300 w-full ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-[18px] h-[18px] flex-shrink-0 text-amber-400" />
              {!isCollapsed && <span>Light Mode</span>}
            </>
          ) : (
            <>
              <Moon className="w-[18px] h-[18px] flex-shrink-0 text-indigo-400" />
              {!isCollapsed && <span>Dark Mode</span>}
            </>
          )}
        </button>

        <hr className="border-slate-800/60" />

        {/* Profile Card & Logout */}
        {user && (
          <div className={`flex items-center justify-between ${isCollapsed ? 'flex-col gap-4' : ''}`}>
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 flex-shrink-0">
                {getInitials(user.name)}
              </div>
              {!isCollapsed && (
                <div className="overflow-hidden">
                  <h4 className="text-sm font-bold text-slate-200 truncate">{user.name}</h4>
                  <p className="text-xs text-slate-400 truncate">{user.email}</p>
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className={`p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 transition-all duration-300 ${
                isCollapsed ? 'mt-2' : ''
              }`}
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block h-screen fixed left-0 top-0 z-40 border-r border-slate-800/40 glass-panel transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
        
        {/* Toggle Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-10 w-6 h-6 rounded-full border border-slate-700 bg-slate-900 text-slate-400 hover:text-white flex items-center justify-center shadow-lg transition-transform"
        >
          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </aside>

      {/* Spacer for Desktop Content */}
      <div className={`hidden md:block transition-all duration-300 ${isCollapsed ? 'pl-20' : 'pl-64'}`} />

      {/* Mobile Top Navigation Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 border-b border-slate-800/40 glass-panel px-4 flex items-center justify-between z-40">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow">
            <Wallet className="w-4.5 h-4.5" />
          </div>
          <span className="font-bold text-md bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
            SmartSpend
          </span>
        </div>
        <button
          onClick={() => setIsMobileOpen(true)}
          className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Sidebar Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsMobileOpen(false)}
          />
          {/* Drawer Panel */}
          <aside className="fixed inset-y-0 left-0 w-64 bg-slate-950/95 border-r border-slate-800 h-full z-50 shadow-2xl flex flex-col justify-between py-6">
            <button
              onClick={() => setIsMobileOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-xl text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
