import React from 'react';
import {
  BarChart3,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Dices,
  FileText,
  History,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  RotateCcw,
  ShieldCheck,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, requiresAuth: true },
  { id: 'learn', label: 'Learn', icon: BookOpen, requiresAuth: false },
  { id: 'practice', label: 'Practice', icon: Dices, requiresAuth: false },
  { id: 'tests', label: 'Mock Exams', icon: FileText, requiresAuth: true },
  { id: 'revision', label: 'Revision', icon: RotateCcw, requiresAuth: true },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, requiresAuth: true },
  { id: 'history', label: 'History', icon: History, requiresAuth: true },
  { id: 'achievements', label: 'Achievements', icon: Trophy, requiresAuth: true },
  { id: 'company_readiness', label: 'Company Readiness', icon: Building2, requiresAuth: true },
];

export default function RightSidebar({
  currentView,
  onNavigate,
  onNavigateSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  currentUser,
  isAdmin = false,
  onOpenAuth,
  onLogout,
  streak = 0,
}) {
  const handleItemClick = (item) => {
    onCloseMobile?.();
    if (item.requiresAuth && !currentUser) {
      onOpenAuth?.();
      return;
    }
    onNavigate(item.id);
  };

  const navContent = (isDrawer = false) => (
    <div className="flex flex-col h-full">
      {/* Header / Collapse Toggle */}
      <div
        className={`flex items-center px-3 py-3 border-b border-black/[0.06] dark:border-slate-800 ${
          !isDrawer && collapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        {(isDrawer || !collapsed) && (
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6e6e73] dark:text-slate-400">
            Workspace
          </span>
        )}
        {isDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-[#6e6e73] hover:text-[#1d1d1f] dark:text-slate-400 dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-[#6e6e73] hover:text-[#1d1d1f] dark:text-slate-400 dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-slate-800 cursor-pointer transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* App Module Links */}
      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto p-2 space-y-1">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleItemClick(item)}
              title={!isDrawer && collapsed ? item.label : undefined}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                !isDrawer && collapsed ? 'justify-center px-0' : ''
              } ${
                active
                  ? 'bg-[#0071e3]/10 text-[#0071e3] dark:bg-[#0071e3]/20 dark:text-blue-300'
                  : 'text-[#6e6e73] dark:text-slate-300 hover:bg-black/[0.04] dark:hover:bg-slate-800 hover:text-[#1d1d1f] dark:hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#0071e3] dark:text-blue-300' : ''}`} />
              {(isDrawer || !collapsed) && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}

        {/* Mobile drawer also includes top navbar links so everything is in one drawer */}
        {isDrawer && (
          <div className="pt-3 mt-3 border-t border-black/[0.06] dark:border-slate-800 space-y-1">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#6e6e73] dark:text-slate-500">
              Site
            </div>
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onNavigate('home');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#6e6e73] dark:text-slate-300 hover:bg-black/[0.04] dark:hover:bg-slate-800 cursor-pointer"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onNavigate('community');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#6e6e73] dark:text-slate-300 hover:bg-black/[0.04] dark:hover:bg-slate-800 cursor-pointer"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Community</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onNavigateSection?.('about');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#6e6e73] dark:text-slate-300 hover:bg-black/[0.04] dark:hover:bg-slate-800 cursor-pointer"
            >
              <Info className="w-4 h-4 shrink-0" />
              <span>About</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onNavigateSection?.('contact');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#6e6e73] dark:text-slate-300 hover:bg-black/[0.04] dark:hover:bg-slate-800 cursor-pointer"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>Contact</span>
            </button>
          </div>
        )}
      </nav>

      {/* Mobile Drawer Account Footer */}
      {isDrawer && currentUser && (
        <div className="p-3 border-t border-black/[0.06] dark:border-slate-800 space-y-1.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onNavigate(currentView === 'admin' ? 'dashboard' : 'admin');
              }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0071e3] text-white text-xs font-semibold cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{currentView === 'admin' ? 'Back to App' : 'Admin Panel'}</span>
            </button>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onNavigate('profile');
              }}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-black/[0.04] dark:bg-slate-800 text-[#1d1d1f] dark:text-slate-200 text-xs font-semibold cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile ({streak}d)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onLogout?.();
              }}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-black/[0.06] dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-13 h-[calc(100vh-3.25rem)] transition-[width] duration-200 ease-out z-30 ${
          collapsed ? 'w-16' : 'w-56'
        }`}
      >
        {navContent(false)}
      </aside>

      {/* Mobile / Tablet Left Slide-out Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-start">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[85vw] h-full bg-white dark:bg-slate-900 border-r border-black/[0.08] dark:border-slate-800 shadow-2xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
