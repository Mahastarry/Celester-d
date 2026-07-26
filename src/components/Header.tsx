/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bell, ShieldCheck, Sparkles, User, LogOut, Award } from 'lucide-react';
import { UserRole, UserProfile, NotificationItem, getAvatarUrl } from '../types';
import { CelesteLogoIcon } from './CelesteLogo';

interface HeaderProps {
  user: UserProfile | null;
  onChangeRole: (role: UserRole) => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  onOpenLegal: (page: string) => void;
  activeView: string;
  onNavigate: (view: string) => void;
  onNavigateToProfile?: () => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export default function Header({
  user,
  onChangeRole,
  notifications = [],
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenLegal,
  activeView,
  onNavigate,
  onNavigateToProfile,
  isAuthenticated,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 w-full lg:pl-[324px] glass-panel border-b border-slate-200/80 px-6 py-3 flex items-center justify-between h-16 bg-white/75 backdrop-blur-md">
      {/* Brand Logo */}
      <div className="flex lg:hidden items-center gap-3 cursor-pointer min-w-[252px] select-none" onClick={() => onNavigate('landing')}>
        <CelesteLogoIcon className="w-9 h-9 flex-shrink-0" />
        <div className="flex flex-col">
          <span className="text-lg tracking-widest text-slate-900 uppercase" style={{ fontFamily: '"Times New Roman", Times, serif', fontStyle: 'italic', fontWeight: 'normal' }}>
            Celesté
          </span>
        </div>
      </div>

      {/* Mid Actions: Quick Info */}
      <div className="hidden md:flex items-center gap-8 flex-1 pl-4">
        <button
          onClick={() => onNavigate('explore')}
          className={`text-sm font-medium transition-colors duration-150 cursor-pointer ${
            activeView === 'explore' ? 'text-purple-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Explore
        </button>
        <button
          onClick={() => onOpenLegal('policies')}
          className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors duration-150 cursor-pointer"
        >
          Policies
        </button>
        <button
          onClick={() => onOpenLegal('authorship')}
          className={`text-sm font-medium transition-colors duration-150 cursor-pointer ${
            activeView === 'about' ? 'text-purple-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          About Us
        </button>
        <button
          onClick={() => onNavigate('pricing')}
          className={`text-sm font-medium transition-colors duration-150 cursor-pointer ${
            activeView === 'pricing' ? 'text-purple-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Pricing
        </button>
        <button
          onClick={() => onNavigate('services')}
          className={`text-sm font-medium transition-colors duration-150 cursor-pointer ${
            activeView === 'services' ? 'text-purple-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Research Services
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              const willShow = !showNotifDropdown;
              setShowNotifDropdown(willShow);
              if (willShow && onMarkAllNotificationsRead) {
                onMarkAllNotificationsRead();
              }
            }}
            className="p-2 text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200/70 transition-all duration-150 relative cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-slate-700">Notifications</span>
                <span className="text-[10px] px-2 py-0.5 bg-purple-50 text-purple-600 font-bold rounded-full font-mono">
                  {unreadCount} new
                </span>
              </div>
              <div className="max-h-[300px] overflow-y-auto">
                {(!notifications || notifications.length === 0) ? (
                  <div className="px-4 py-6 text-center text-xs text-slate-400 font-mono">No notifications yet.</div>
                ) : (
                  (notifications || []).map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => onMarkNotificationRead(notif.id)}
                      className={`px-4 py-2.5 hover:bg-slate-50 border-b border-slate-100/50 flex flex-col gap-1 transition-colors duration-150 cursor-pointer ${
                        !notif.read ? 'bg-purple-50/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-xs text-slate-800 leading-snug">{notif.title}</span>
                        {!notif.read && <div className="h-1.5 w-1.5 rounded-full bg-purple-500 mt-1 flex-shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-600 leading-normal">{notif.message}</p>
                      <span className="text-[9px] text-slate-400 font-mono mt-0.5">{notif.timestamp}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sign in with Google or User Profile */}
        {!isAuthenticated ? (
          <button
            onClick={onSignIn}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold font-mono shadow-sm transition-all duration-150 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Continue with Email</span>
          </button>
        ) : (
          <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
            <div 
              className="relative cursor-pointer hover:opacity-80 transition-all active:scale-95 duration-150"
              onClick={onNavigateToProfile}
              title="Profile & Payments"
            >
              <img
                src={getAvatarUrl(user?.avatar)}
                alt={user?.name || ''}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-inner animate-in fade-in duration-300"
                referrerPolicy="no-referrer"
              />
              {user?.isVerified && (
                <span className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full p-[1px] shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                </span>
              )}
            </div>
            <div 
              className="hidden lg:flex flex-col leading-none cursor-pointer hover:text-purple-600 transition-colors"
              onClick={onNavigateToProfile}
              title="Profile & Payments"
            >
              <span className="text-xs font-bold text-slate-800 hover:text-purple-600 transition-colors">{user?.name}</span>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5">{user?.institution || 'Not provided'}</span>
            </div>
            <button
              onClick={onSignOut}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
