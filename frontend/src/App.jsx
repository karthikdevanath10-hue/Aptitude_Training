import React, { useState, useEffect } from 'react';
import { UserCheck, X, ArrowRight } from 'lucide-react';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import LearnHub from './components/LearnHub';
import PracticeHub from './components/PracticeHub';
import RevisionHub from './components/RevisionHub';
import CommunityResourcesHub from './components/CommunityResourcesHub';
import DoubtAssistant from './components/DoubtAssistant';
import Dashboard from './components/Dashboard';
import TestList from './components/TestList';
import TestEngine from './components/TestEngine';
import ResultReport from './components/ResultReport';
import AdminPortal from './components/AdminPortal';
import ProfileAccount from './components/ProfileAccount';
import AuthModal from './components/AuthModal';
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

  // Default to clean Light Mode (aptitude_theme_v2)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('aptitude_theme_v2') || 'light';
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
        />
      )}

      {/* Main Dynamic Viewport */}
      <main className="flex-1">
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

      {/* Floating AI Doubt Assistant (hidden during active exam) */}
      {currentView !== 'active_test' && (
        <DoubtAssistant userId={currentUser?.id} />
      )}

      {/* Clean Apple-Style Footer */}
      {currentView !== 'active_test' && (
        <footer className="border-t border-black/[0.06] dark:border-slate-800 bg-[#f5f5f7] dark:bg-slate-900 py-8 text-xs text-[#6e6e73] dark:text-slate-400">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[#1d1d1f] dark:text-white">
                AptitudeX
              </span>
              <span>&bull;</span>
              <span>KauraHub Campus Placement Platform</span>
            </div>

            <div className="flex items-center gap-5 font-medium">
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
            </div>

            <div>&copy; {new Date().getFullYear()} AptitudeX. All rights reserved.</div>
          </div>
        </footer>
      )}
    </div>
  );
}
