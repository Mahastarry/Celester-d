/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Grid, 
  PlusCircle, 
  TrendingUp, 
  FileText, 
  Award,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Sparkles,
  Users,
  MessageSquare,
  Bell,
  Layers,
  ShieldCheck,
  BookOpen,
  Scale,
  Lock,
  AlertTriangle,
  Globe,
  Radio,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, getAvatarUrl } from '../types';
import { CelesteLogoIcon } from './CelesteLogo';

interface SidebarProps {
  user: UserProfile | null;
  activeView: string;
  onNavigate: (view: string) => void;
  onOpenLegal: (page: string) => void;
  dashboardSubTab?: 'metrics' | 'my_projects' | 'profile' | 'messages' | 'notifications' | 'applications';
  setDashboardSubTab?: (tab: 'metrics' | 'my_projects' | 'profile' | 'messages' | 'notifications' | 'applications') => void;
  unreadMessagesCount?: number;
  unreadNotificationsCount?: number;
}

export default function Sidebar({
  user,
  activeView,
  onNavigate,
  onOpenLegal,
  dashboardSubTab = 'metrics',
  setDashboardSubTab,
  unreadMessagesCount = 0,
  unreadNotificationsCount = 0,
}: SidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  // Core navigation configurations
  const coreWorkspaceItems = [
    { 
      id: 'landing', 
      label: 'Home Page', 
      icon: Home, 
      action: () => onNavigate('landing') 
    },
    { 
      id: 'explore', 
      label: 'Explore', 
      icon: Grid, 
      action: () => onNavigate('explore') 
    },
    { 
      id: 'dashboard', 
      subId: 'metrics',
      label: 'My Dashboard', 
      icon: Award, 
      action: () => {
        onNavigate('dashboard');
        if (setDashboardSubTab) setDashboardSubTab('metrics');
      }
    },
    { 
      id: 'my_collaborations', 
      subId: 'my_projects',
      label: 'My Collaborations', 
      icon: Users, 
      action: () => {
        onNavigate('dashboard');
        if (setDashboardSubTab) setDashboardSubTab('my_projects');
      }
    },
    { 
      id: 'messages', 
      subId: 'messages',
      label: 'Messages', 
      icon: MessageSquare, 
      badge: unreadMessagesCount,
      action: () => {
        onNavigate('dashboard');
        if (setDashboardSubTab) setDashboardSubTab('messages');
      }
    },
    { 
      id: 'notifications', 
      subId: 'notifications',
      label: 'Notifications', 
      icon: Bell, 
      badge: unreadNotificationsCount,
      action: () => {
        onNavigate('dashboard');
        if (setDashboardSubTab) setDashboardSubTab('notifications');
      }
    },
    { 
      id: 'saved_proposals', 
      subId: 'my_projects',
      label: 'Saved Proposals', 
      icon: FileText, 
      action: () => {
        onNavigate('dashboard');
        if (setDashboardSubTab) setDashboardSubTab('my_projects');
      }
    },
    { 
      id: 'applications', 
      subId: 'applications',
      label: 'My Applications', 
      icon: FileText, 
      action: () => {
        onNavigate('dashboard');
        if (setDashboardSubTab) setDashboardSubTab('applications');
      }
    },
    { 
      id: 'publish', 
      label: 'Publish Proposal', 
      icon: PlusCircle, 
      action: () => onNavigate('publish') 
    },
    {
      id: 'pricing',
      label: 'Membership & Pricing',
      icon: Sparkles,
      action: () => onNavigate('pricing')
    },
    {
      id: 'services',
      label: 'Research Services',
      icon: BookOpen,
      action: () => onNavigate('services')
    }
  ];

  const governanceItems = [
    { id: 'policies', label: 'Terms, Governance & Policies', icon: ShieldCheck, page: 'policies' }
  ];

  // Helper to determine if a menu item is active
  const isItemActive = (item: any) => {
    if (item.subId) {
      return activeView === 'dashboard' && dashboardSubTab === item.subId;
    }
    return activeView === item.id;
  };

  // Helper to filter items based on user role restrictions
  const isAllowedForRole = (itemId: string) => {
    return true;
  };

  return (
    <>
      {/* ==================== DESKTOP SIDEBAR ==================== */}
      <aside 
        id="desktop-sidebar"
        className="w-[300px] h-screen bg-white/90 backdrop-blur-2xl border-r border-slate-200/60 flex flex-col justify-between p-6 select-none flex-shrink-0 hidden lg:flex fixed top-0 left-0 z-40 shadow-xs"
      >
        {/* Floating gradient background orbs inside the sidebar for premium depth */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-48 h-48 bg-purple-200/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-40 h-40 bg-cyan-200/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col flex-1 min-h-0">
          {/* Brand Logo Header */}
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100/60 cursor-pointer select-none" onClick={() => onNavigate('landing')}>
            <CelesteLogoIcon className="w-8 h-8 flex-shrink-0" />
            <span className="font-serif font-extrabold text-lg tracking-widest text-slate-900 uppercase">
              Celesté
            </span>
          </div>

          {/* Core Workspace & Section List */}
          <div className="flex flex-col gap-6 overflow-y-auto pr-1 scrollbar-thin flex-1">
          {/* Core Workspace Section */}
          <div>
            <span className="text-[11px] font-bold font-mono text-slate-400 uppercase tracking-widest px-3 block mb-3.5">
              Core Workspace
            </span>
            <nav className="flex flex-col gap-1">
              {coreWorkspaceItems.filter(item => isAllowedForRole(item.id)).map((item) => {
                const Icon = item.icon;
                const isActive = isItemActive(item);
                return (
                  <button
                    key={item.id}
                    onClick={item.action}
                    className="group relative w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer text-slate-600 hover:text-slate-900"
                  >
                    {/* Active Pill Highlight */}
                    {isActive && (
                      <motion.div 
                        layoutId="active-nav-pill"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        className="absolute inset-0 bg-purple-50 border border-purple-100/50 rounded-xl shadow-xs"
                      />
                    )}

                    {/* Active Left Vertical bar indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-2 bottom-2 w-1 bg-purple-600 rounded-r-md" />
                    )}

                    <div className="relative">
                      <Icon className={`w-4 h-4 transition-all duration-300 group-hover:scale-110 ${
                        isActive ? 'text-purple-600 font-semibold' : 'text-slate-400 group-hover:text-purple-600'
                      }`} />
                    </div>

                    <span className={`relative transition-all duration-300 ${isActive ? 'font-bold text-purple-950' : 'text-slate-600'}`}>
                      {item.label}
                    </span>

                    {/* Badge capsules for Messages / Notifications */}
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="relative ml-auto text-[10px] font-bold font-mono bg-purple-100/60 text-purple-700 px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}

                    {/* Role badge for dashboard */}
                    {item.id === 'dashboard' && user && (
                      <span className="relative ml-auto text-[9px] font-bold font-mono bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded-md border border-purple-100/50">
                        {user.role}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <hr className="border-slate-100/70" />

          {/* Governance & Policies Section */}
          <div>
            <span className="text-[11px] font-bold font-mono text-slate-400 uppercase tracking-widest px-3 block mb-3">
              Governance
            </span>
            <div className="flex flex-col gap-1">
              {governanceItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onOpenLegal(item.page)}
                    className="w-full text-left px-4 py-2 text-slate-500 hover:text-slate-900 text-xs font-medium transition-all duration-200 cursor-pointer flex items-center gap-3 group rounded-xl hover:bg-slate-50/80"
                  >
                    <Icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-500 transition-colors" />
                    <span className="transition-colors group-hover:text-slate-800">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

        {/* Bottom Profile Card */}
        <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 mt-auto">
          
          {/* User Profile Card */}
          {!user ? (
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer shadow-sm font-mono"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sign in with Google</span>
            </button>
          ) : (
            <div 
              onClick={() => {
                onNavigate('dashboard');
                if (setDashboardSubTab) setDashboardSubTab('profile');
              }}
              className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-2xl cursor-pointer border border-transparent hover:border-slate-150 transition-all duration-300"
              title="View Profile Settings"
            >
              <div className="relative">
                <img 
                  src={getAvatarUrl(user.avatar)} 
                  alt={user.name} 
                  className="w-10 h-10 rounded-xl object-cover border border-slate-150 shadow-xs"
                  referrerPolicy="no-referrer"
                />
                {user.isVerified && (
                  <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 border-2 border-white">
                    <ShieldCheck className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>
              
              <div className="flex flex-col min-w-0 flex-1">
                <span className="font-semibold text-xs text-slate-900 truncate tracking-tight">{user.name}</span>
                <span className="text-[10px] text-purple-600 font-bold truncate">{user.membershipType || 'Explorer'} Tier</span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ==================== TABLET/MOBILE SIDEBAR NAVIGATION BAR (STATIC BOTTOM RAIL FOR BETTER UX) ==================== */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-xl border-t border-slate-200/60 z-30 flex items-center justify-around px-4">
        {coreWorkspaceItems.slice(0, 5).filter(item => isAllowedForRole(item.id)).map((item) => {
          const Icon = item.icon;
          const isActive = isItemActive(item);
          return (
            <button
              key={item.id}
              onClick={item.action}
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
                isActive ? 'text-purple-600 font-bold' : 'text-slate-500'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-purple-600' : 'text-slate-400'}`} />
              <span className="text-[9px] mt-1 font-medium">{item.label.split(' ').pop()}</span>
            </button>
          );
        })}
        <button
          onClick={() => setIsMobileOpen(true)}
          className="flex flex-col items-center justify-center p-2 text-slate-500"
        >
          <Menu className="w-5 h-5 text-slate-400" />
          <span className="text-[9px] mt-1 font-medium">More</span>
        </button>
      </div>

      {/* ==================== MOBILE DRAWER OVERLAY ==================== */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            {/* Blur background backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-md"
              onClick={() => setIsMobileOpen(false)}
            />

            {/* Sliding panel drawer container */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-80 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col justify-between p-6 z-10 border-r border-slate-200"
            >
              <div className="space-y-6 overflow-y-auto pr-1">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3 select-none cursor-pointer" onClick={() => { onNavigate('landing'); setIsMobileOpen(false); }}>
                    <CelesteLogoIcon className="w-8 h-8 flex-shrink-0" />
                    <span className="font-serif font-extrabold text-lg tracking-widest text-slate-900 uppercase">
                      Celesté
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileOpen(false)}
                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Navigation Items */}
                <div>
                  <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-3">
                    Core Workspace
                  </span>
                  <nav className="flex flex-col gap-1">
                    {coreWorkspaceItems.filter(item => isAllowedForRole(item.id)).map((item) => {
                      const Icon = item.icon;
                      const isActive = isItemActive(item);
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            item.action();
                            setIsMobileOpen(false);
                          }}
                          className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer w-full text-left ${
                            isActive
                              ? 'bg-purple-50 text-purple-600 border border-purple-100/50'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${isActive ? 'text-purple-500' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                {/* Governance Section */}
                <div className="border-t border-slate-100 pt-4">
                  <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-3">
                    Governance
                  </span>
                  <div className="flex flex-col gap-1">
                    {governanceItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          onOpenLegal(item.page);
                          setIsMobileOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2 text-slate-500 hover:text-slate-900 text-xs font-semibold transition-colors duration-150 cursor-pointer flex items-center gap-2.5 hover:bg-slate-50 rounded-xl"
                      >
                        <item.icon className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Info / Status */}
              <div className="space-y-4 border-t border-slate-100 pt-5 mt-auto">

                {/* Profile row */}
                {!user ? (
                  <button
                    onClick={() => {
                      onNavigate('dashboard');
                      setIsMobileOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer shadow-sm font-mono"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Sign in with Google</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <img 
                      src={getAvatarUrl(user.avatar)} 
                      alt={user.name} 
                      className="w-9 h-9 rounded-xl object-cover border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="font-bold text-xs text-slate-900 truncate">{user.name}</span>
                      <span className="text-[10px] text-purple-600 font-bold truncate">{user.membershipType || 'Explorer'} Tier</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
