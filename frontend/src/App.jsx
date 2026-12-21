import React, { useState, useEffect } from 'react';
import { UserCheck, X, ArrowRight, Accessibility, ChevronRight, MessageSquarePlus, ShieldAlert } from 'lucide-react';
import Navbar from './components/Navbar';
import RightSidebar from './components/RightSidebar';
import HomeView from './components/HomeView';
import LearnHub from './components/LearnHub';
import PracticeHub from './components/PracticeHub';
import RevisionHub from './components/RevisionHub';
import AnalyticsPage from './components/AnalyticsPage';
import HistoryPage from './components/HistoryPage';
import AchievementsPage from './components/AchievementsPage';
import CompanyReadinessPage from './components/CompanyReadinessPage';
import CommunityResourcesHub from './components/CommunityResourcesHub';
import DoubtAssistant from './components/DoubtAssistant';
import Dashboard from './components/Dashboard';
import TestList from './components/TestList';
import TestEngine from './components/TestEngine';
import ResultReport from './components/ResultReport';
import AdminPortal from './components/AdminPortal';
import ProfileAccount from './components/ProfileAccount';
import AuthModal from './components/AuthModal';
import AccessibilityModal from './components/AccessibilityModal';
import FeedbackModal from './components/FeedbackModal';
import CookieBanner from './components/CookieBanner';
import { LEGAL_DOCS } from './data/learningContent';
import {
  applyA11yPrefs,
  getA11yPrefs,
  getCookieConsent,
  getMaintenanceBanner,
  saveA11yPrefs,
  saveCookieConsent,
} from './utils/platformOpsStorage';
import { hydrateUserLearningState } from './utils/learningStorage';
import {
  startTestSession,
  getAttemptResults,
  getDashboardData,
  getTests,
  getAuthSession,
  loginWithGoogle,
  logoutUser,
} from './services/dataService';
import { supabase } from './services/supabaseClient';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getAuthSession());
  const isAdmin = currentUser?.role === 'admin';
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [initialProfileEdit, setInitialProfileEdit] = useState(false);
  const [profilePromptDismissed, setProfilePromptDismissed] = useState(() => {
    try {
      return localStorage.getItem('aptitude_profile_prompt_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  // Land on 'admin' for Admin, 'dashboard' for Student, or 'home' when logged out
  const [currentView, setCurrentView] = useState(() => {
    const session = getAuthSession();
    if (!session) return 'home';
    return session.role === 'admin' ? 'admin' : 'dashboard';
  }); // 'home' | 'dashboard' | 'tests' | 'active_test' | 'result' | 'admin' | 'profile'

  const [activeTestAttempt, setActiveTestAttempt] = useState(null);
  const [lastResultData, setLastResultData] = useState(null);
  const [practiceCategory, setPracticeCategory] = useState('');
  const [userStreak, setUserStreak] = useState(() => currentUser?.current_streak || 0);
  const [candidateName, setCandidateName] = useState(
    () => currentUser?.full_name || 'Candidate'
  );
  const [a11yPrefs, setA11yPrefs] = useState(() => getA11yPrefs());
  const [showA11yModal, setShowA11yModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState(null);
  const [cookieConsent, setCookieConsent] = useState(() => getCookieConsent());
  const [maintenanceBanner, setMaintenanceBanner] = useState(() => getMaintenanceBanner());
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('aptitudex_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('aptitudex_sidebar_collapsed', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    applyA11yPrefs(a11yPrefs);
  }, [a11yPrefs]);

  useEffect(() => {
    setMaintenanceBanner(getMaintenanceBanner());
  }, [currentView]);

  // Restore user's cloud-synced learning state whenever they log in or refresh
  useEffect(() => {
    if (currentUser?.id) {
      hydrateUserLearningState(currentUser.id);
    }
  }, [currentUser?.id]);

  const VIEW_LABELS = {
    dashboard: 'Dashboard',
    learn: 'Learn Hub',
    practice: 'Practice Hub',
    tests: 'Mock Exams',
    revision: 'Revision',
    analytics: 'Analytics',
    history: 'History',
    achievements: 'Achievements',
    company_readiness: 'Company Readiness',
    community: 'Community',
    result: 'Result Report',
    profile: 'My Profile',
    admin: 'Admin Portal',
  };

  // Default to clean Light Mode on first visit, and strictly remember user's selection
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('aptitude_theme_v2');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('aptitude_theme_v2', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const syncUserMetrics = async () => {
    try {
      const data = await getDashboardData(currentUser?.id);
      if (data?.user) {
        if (data.user.current_streak !== undefined) {
          setUserStreak(data.user.current_streak);
        }
        if (data.user.full_name) {
          setCandidateName(data.user.full_name);
        }
      }
    } catch (err) {
      console.warn('Sync error:', err);
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      if (currentUser.full_name) setCandidateName(currentUser.full_name);
      syncUserMetrics();
    } else if (currentUser?.role === 'admin') {
      setCandidateName(currentUser.full_name || 'Administrator');
    }
  }, [currentView, currentUser]);

  // Complete Google OAuth redirect login automatically
  useEffect(() => {
    if (!supabase) return undefined;

    const syncOAuthUser = async (session) => {
      const oauthEmail = session?.user?.email;
      if (!oauthEmail) return;
      const existing = getAuthSession();
      if (existing && existing.email?.toLowerCase() === oauthEmail.toLowerCase()) return;

      try {
        const oauthName =
          session.user.user_metadata?.full_name ||
          session.user.user_metadata?.name ||
          oauthEmail.split('@')[0];
        const res = await loginWithGoogle({
          name: oauthName,
          email: oauthEmail,
          googleId: session.user.id,
        });
        if (res?.user) {
          handleAuthSuccess(res.user, false);
        }
      } catch (err) {
        console.warn('Google OAuth sync error:', err.message);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) syncOAuthUser(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        syncOAuthUser(session);
      }
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const handleNavigateSection = (sectionId) => {
    setCurrentView('home');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleStartTest = async (testId) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    try {
      let targetTestId = testId;
      if (!targetTestId) {
        const tests = await getTests();
        if (tests && tests.length > 0) {
          targetTestId = tests[0].id;
        }
      }
      const attemptData = await startTestSession(targetTestId, currentUser?.id);
      setActiveTestAttempt(attemptData);
      setCurrentView('active_test');
    } catch (err) {
      alert('Failed to launch test session: ' + err.message);
    }
  };

  const handleSelectPastAttempt = async (attemptId) => {
    try {
      const data = await getAttemptResults(attemptId);
      if (data) {
        setLastResultData(data);
        setCurrentView('result');
      } else {
        alert('Could not locate scorecard for this assessment attempt.');
      }
    } catch (err) {
      alert('Could not fetch attempt scorecard: ' + err.message);
    }
  };

  const handleTestSubmitted = (result) => {
    setLastResultData(result);
    setActiveTestAttempt(null);
    setCurrentView('result');
    syncUserMetrics();
  };

  const handleAuthSuccess = (user, isNewUser = false) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    if (user?.full_name) {
      setCandidateName(user.full_name);
    }
    setUserStreak(user?.current_streak || 0);
    if (isNewUser && user?.role !== 'admin') {
      setProfilePromptDismissed(false);
      try {
        localStorage.removeItem('aptitude_profile_prompt_dismissed');
      } catch {
        // ignore storage errors
      }
    }
    setInitialProfileEdit(false);
    setCurrentView(user?.role === 'admin' ? 'admin' : 'dashboard');
  };

  const handleLogout = () => {
    if (supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    logoutUser();
    setCurrentUser(null);
    setCandidateName('Candidate');
    setUserStreak(0);
    setInitialProfileEdit(false);
    setCurrentView('home');
  };

  const handleDismissProfilePrompt = () => {
    setProfilePromptDismissed(true);
    try {
      localStorage.setItem('aptitude_profile_prompt_dismissed', 'true');
    } catch {
      // ignore storage errors
    }
  };

  const handleOpenProfileEdit = () => {
    setInitialProfileEdit(true);
    setCurrentView('profile');
  };

  const needsProfileCompletion =
    Boolean(currentUser) &&
    !isAdmin &&
    !profilePromptDismissed &&
    (!currentUser.college || !currentUser.degree);

  return (
    <div className="min-h-screen bg-[#f5f5f7] dark:bg-slate-950 text-[#1d1d1f] dark:text-slate-100 flex flex-col font-sans selection:bg-[#0071e3] selection:text-white">
      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onAuthSuccess={handleAuthSuccess}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {/* Maintenance Announcement Banner (configured from Admin Operations) */}
      {maintenanceBanner?.enabled && maintenanceBanner?.message && currentView !== 'active_test' && (
        <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800 px-4 py-2 text-xs text-amber-900 dark:text-amber-200">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 font-medium">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>{maintenanceBanner.message}</span>
          </div>
        </div>
      )}

      {/* Top Sticky Navbar (hidden during distraction-free exam) */}
      {currentView !== 'active_test' && (
        <Navbar
          currentView={currentView}
          setCurrentView={setCurrentView}
          onNavigateSection={handleNavigateSection}
          streak={userStreak}
          theme={theme}
          onToggleTheme={toggleTheme}
          candidateName={candidateName}
          currentUser={currentUser}
          onOpenAuth={() => setShowAuthModal(true)}
          onLogout={handleLogout}
          isAdmin={isAdmin}
          onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
        />
      )}

      {/* Main Layout Row: Collapsible Left Sidebar + Content */}
      <div className="flex-1 flex min-w-0">
      {/* Collapsible Left Sidebar (hidden during full-screen exam) */}
      {currentView !== 'active_test' && (
        <RightSidebar
          currentView={currentView}
          onNavigate={setCurrentView}
          onNavigateSection={handleNavigateSection}
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapsed}
          mobileOpen={mobileDrawerOpen}
          onCloseMobile={() => setMobileDrawerOpen(false)}
          currentUser={currentUser}
          isAdmin={isAdmin}
          onOpenAuth={() => setShowAuthModal(true)}
          onLogout={handleLogout}
          streak={userStreak}
        />
      )}

      {/* Main Dynamic Viewport */}
      <main className="flex-1 min-w-0">
        {/* Subtle Breadcrumb Navigation on internal views */}
        {currentView !== 'home' && currentView !== 'active_test' && VIEW_LABELS[currentView] && (
          <nav
            aria-label="Breadcrumb"
            className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 text-[11px] font-medium text-[#6e6e73] dark:text-slate-400 flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="hover:text-[#0071e3] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3 h-3 opacity-60" />
            <span className="text-[#1d1d1f] dark:text-white font-semibold">
              {VIEW_LABELS[currentView]}
            </span>
          </nav>
        )}

        {currentView === 'home' && (
          <HomeView
            currentUser={currentUser}
            onOpenAuth={() => setShowAuthModal(true)}
            onNavigateView={setCurrentView}
            onStartQuickTest={handleStartTest}
          />
        )}

        {currentView === 'learn' && (
          <LearnHub
            userId={currentUser?.id}
            onStartTopicPractice={(catName) => {
              setPracticeCategory(catName || '');
              setCurrentView('practice');
            }}
          />
        )}

        {currentView === 'practice' && (
          <PracticeHub
            userId={currentUser?.id}
            initialCategory={practiceCategory}
            onOpenLearn={() => setCurrentView('learn')}
          />
        )}

        {currentView === 'revision' && currentUser && (
          <RevisionHub userId={currentUser?.id} />
        )}

        {currentView === 'community' && (
          <CommunityResourcesHub
            currentUser={currentUser}
            onOpenLearn={() => setCurrentView('learn')}
          />
        )}

        {currentView === 'dashboard' && needsProfileCompletion && (
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                    Complete your academic profile (optional)
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
                    Add your college, degree, or SRN anytime to personalize placement readiness.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={handleOpenProfileEdit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <span>Complete Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDismissProfilePrompt}
                  aria-label="Dismiss profile reminder"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {currentView === 'dashboard' && currentUser && (
          <Dashboard
            onStartTest={handleStartTest}
            onSelectAttempt={handleSelectPastAttempt}
            onNavigateView={setCurrentView}
            currentUser={currentUser}
            userId={currentUser?.id}
          />
        )}

        {currentView === 'analytics' && currentUser && (
          <AnalyticsPage
            currentUser={currentUser}
            userId={currentUser?.id}
            onNavigateView={setCurrentView}
          />
        )}

        {currentView === 'history' && currentUser && (
          <HistoryPage
            currentUser={currentUser}
            userId={currentUser?.id}
            onSelectAttempt={handleSelectPastAttempt}
            onStartTest={handleStartTest}
          />
        )}

        {currentView === 'achievements' && currentUser && (
          <AchievementsPage
            currentUser={currentUser}
            userId={currentUser?.id}
          />
        )}

        {currentView === 'company_readiness' && currentUser && (
          <CompanyReadinessPage
            currentUser={currentUser}
            userId={currentUser?.id}
            onNavigateView={setCurrentView}
          />
        )}

        {currentView === 'tests' && (
          <TestList
            onStartTest={handleStartTest}
            onOpenPractice={() => setCurrentView('practice')}
          />
        )}

        {currentView === 'active_test' && activeTestAttempt && (
          <TestEngine
            testId={activeTestAttempt.test_id}
            attemptData={activeTestAttempt}
            onTestSubmitted={handleTestSubmitted}
            onExit={() => setCurrentView('dashboard')}
            theme={theme}
            onToggleTheme={toggleTheme}
            userId={currentUser?.id}
          />
        )}

        {currentView === 'result' && (
          <ResultReport
            resultData={lastResultData}
            onBackToDashboard={() => setCurrentView('dashboard')}
            onRetake={() => handleStartTest(lastResultData?.test_id)}
          />
        )}

        {currentView === 'admin' && isAdmin && <AdminPortal />}

        {currentView === 'admin' && !isAdmin && (
          <HomeView
            currentUser={currentUser}
            onOpenAuth={() => setShowAuthModal(true)}
            onNavigateView={setCurrentView}
            onStartQuickTest={handleStartTest}
          />
        )}

        {currentView === 'profile' && currentUser && (
          <ProfileAccount
            onSelectAttempt={handleSelectPastAttempt}
            theme={theme}
            onToggleTheme={toggleTheme}
            initialEdit={initialProfileEdit}
            currentUser={currentUser}
            userId={currentUser?.id}
          />
        )}
      </main>
      </div>

      {/* Floating AI Doubt Assistant (hidden during active exam) */}
      {currentView !== 'active_test' && (
        <DoubtAssistant userId={currentUser?.id} />
      )}

      {/* Clean Apple-Style Footer with Legal, Accessibility & Support */}
      {currentView !== 'active_test' && (
        <footer className="border-t border-black/[0.06] dark:border-slate-800 bg-[#f5f5f7] dark:bg-slate-900 py-8 text-xs text-[#6e6e73] dark:text-slate-400">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#1d1d1f] dark:text-white">
                  AptitudeX
                </span>
                <span>&bull;</span>
                <span>KauraHub Campus Placement Platform</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 font-medium">
                <button
                  type="button"
                  onClick={() => handleNavigateSection('home')}
                  className="hover:text-[#1d1d1f] dark:hover:text-white cursor-pointer"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() =>
                    currentUser ? setCurrentView('tests') : setShowAuthModal(true)
                  }
                  className="hover:text-[#1d1d1f] dark:hover:text-white cursor-pointer"
                >
                  Mock Exams
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateSection('about')}
                  className="hover:text-[#1d1d1f] dark:hover:text-white cursor-pointer"
                >
                  About
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateSection('contact')}
                  className="hover:text-[#1d1d1f] dark:hover:text-white cursor-pointer"
                >
                  Contact
                </button>
                <button
                  type="button"
                  onClick={() => setShowFeedbackModal(true)}
                  className="inline-flex items-center gap-1 hover:text-[#0071e3] cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Support</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowA11yModal(true)}
                  className="inline-flex items-center gap-1 hover:text-[#0071e3] cursor-pointer"
                >
                  <Accessibility className="w-3.5 h-3.5" />
                  <span>Accessibility</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-black/[0.05] dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px]">
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                {[
                  { key: 'privacy', label: 'Privacy' },
                  { key: 'terms', label: 'Terms' },
                  { key: 'cookies', label: 'Cookies' },
                  { key: 'accessibility', label: 'Accessibility Statement' },
                  { key: 'integrity', label: 'Anti-Cheating' },
                  { key: 'copyright', label: 'Copyright' },
                  { key: 'moderation', label: 'Moderation' },
                  { key: 'grievance', label: 'Grievance Officer' },
                ].map((doc) => (
                  <button
                    key={doc.key}
                    type="button"
                    onClick={() => setActiveLegalDoc(LEGAL_DOCS[doc.key])}
                    className="hover:text-[#1d1d1f] dark:hover:text-white cursor-pointer"
                  >
                    {doc.label}
                  </button>
                ))}
              </div>
              <div>&copy; {new Date().getFullYear()} AptitudeX. All rights reserved.</div>
            </div>
          </div>
        </footer>
      )}

      {/* Accessibility Settings Modal */}
      {showA11yModal && (
        <AccessibilityModal
          prefs={a11yPrefs}
          onChange={(next) => setA11yPrefs(saveA11yPrefs(next))}
          onClose={() => setShowA11yModal(false)}
          onOpenStatement={() => {
            setShowA11yModal(false);
            setActiveLegalDoc(LEGAL_DOCS.accessibility);
          }}
        />
      )}

      {/* Feedback & Support Ticket Modal */}
      {showFeedbackModal && (
        <FeedbackModal
          currentUser={currentUser}
          onClose={() => setShowFeedbackModal(false)}
        />
      )}

      {/* Legal Policy Modal */}
      {activeLegalDoc && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-zinc-900 border border-black/[0.08] dark:border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-[#1d1d1f] dark:text-white">
                {activeLegalDoc.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                aria-label="Close policy dialog"
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#6e6e73] dark:text-zinc-300 leading-relaxed">
              {activeLegalDoc.body}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="px-5 py-2 rounded-full bg-[#0071e3] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Minimal Cookie Consent Banner */}
      {!cookieConsent && currentView !== 'active_test' && (
        <CookieBanner
          onAccept={(choice) => setCookieConsent(saveCookieConsent(choice))}
          onOpenPolicy={() => setActiveLegalDoc(LEGAL_DOCS.cookies)}
        />
      )}
    </div>
  );
}
