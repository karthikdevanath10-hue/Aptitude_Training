import React from 'react';
import { Award, BookOpen, Flame, LayoutDashboard, LogOut, Moon, ShieldCheck, Sun, User } from 'lucide-react';

export default function Navbar({ currentView, setCurrentView, streak = 0, theme = 'light', onToggleTheme, candidateName = 'Candidate', onLogout }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
    { id: 'tests', label: 'Mock Exams', shortLabel: 'Exams', icon: BookOpen },
    { id: 'admin', label: 'Admin Bank', shortLabel: 'Admin', icon: ShieldCheck },
    { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User }
  ];

  return (
    <>
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
          
          {/* Corporate Brand */}
          <div 
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center space-x-2 sm:space-x-3 cursor-pointer group shrink-0"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 flex items-center justify-center shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <span className="text-base sm:text-xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
                Aptitude<span className="text-blue-600 dark:text-blue-400">Training</span>
              </span>
              <span className="hidden sm:block text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 -mt-1 font-bold">
                Corporate Recruitment Platform
              </span>
            </div>
          </div>

          {/* Desktop Navigation Tabs (Hidden on Mobile) */}
          <nav className="hidden md:flex items-center space-x-1 sm:space-x-2">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right side: Theme Switcher, Streak & Profile Quick Click */}
          <div className="flex items-center space-x-1.5 sm:space-x-3">
            
            {/* THEME TOGGLE BUTTON */}
            <button
              onClick={onToggleTheme}
              aria-label="Toggle Theme"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Corporate Light Mode'}
              className="p-1.5 sm:p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer flex items-center justify-center shadow-xs"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-blue-700 fill-blue-700/10" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400 fill-amber-400/20" />
              )}
            </button>

            {/* Streak Indicator */}
            <div 
              onClick={() => setCurrentView('profile')}
              title="Click to view Streak & Consistency Badges"
              className="flex items-center space-x-1 sm:space-x-1.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-bold shadow-xs cursor-pointer hover:scale-105 transition-transform"
            >
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
              <span>{streak}d <span className="hidden sm:inline">Streak</span></span>
            </div>

            {/* Student Avatar (Clickable to Profile) */}
            <div className="flex items-center space-x-1.5 sm:space-x-2 pl-1.5 sm:pl-2 border-l border-slate-200 dark:border-slate-800">
              <div 
                onClick={() => setCurrentView('profile')}
                title="View Candidate Profile & Account"
                className="flex items-center space-x-2 cursor-pointer group"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-100 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold text-xs group-hover:ring-2 group-hover:ring-blue-400 transition-all">
                  <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div className="hidden lg:block text-left">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {candidateName}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">Aptitude Candidate</div>
                </div>
              </div>

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  title="Sign Out / Switch Account"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              )}
            </div>

          </div>

        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Thumb-friendly App Experience) */}
      <nav 
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 backdrop-blur py-1 px-2 shadow-lg flex items-center justify-around"
      >
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all cursor-pointer min-w-[64px] ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              <div className={`p-1 rounded-lg transition-colors ${
                isActive ? 'bg-blue-50 dark:bg-blue-950/60' : ''
              }`}>
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
