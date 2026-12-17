import React, { useState, useEffect } from 'react';
import { UserCheck, X, ArrowRight } from 'lucide-react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import TestList from './components/TestList';
import TestEngine from './components/TestEngine';
import ResultReport from './components/ResultReport';
import AdminPortal from './components/AdminPortal';
import ProfileAccount from './components/ProfileAccount';
import AuthModal from './components/AuthModal';
import { 
  startTestSession, getAttemptResults, getDashboardData, 
  getTests, getAuthSession, logoutUser 
} from './services/dataService';

export default function App() {
  // Authentication State: Check if user has an active session
  const [currentUser, setCurrentUser] = useState(() => getAuthSession());
  const isAdmin = currentUser?.role === 'admin';
  const [initialProfileEdit, setInitialProfileEdit] = useState(false);
  const [profilePromptDismissed, setProfilePromptDismissed] = useState(() => {
    try {
      return localStorage.getItem('aptitude_profile_prompt_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  const [currentView, setCurrentView] = useState(() =>
    getAuthSession()?.role === 'admin' ? 'admin' : 'dashboard'
  ); // 'dashboard' | 'tests' | 'active_test' | 'result' | 'admin' | 'profile'
  const [activeTestAttempt, setActiveTestAttempt] = useState(null);
  const [lastResultData, setLastResultData] = useState(null);
  const [userStreak, setUserStreak] = useState(() => currentUser?.current_streak || 0);
  const [candidateName, setCandidateName] = useState(() => currentUser?.full_name || 'Candidate');
  const [savedResumeAttemptId, setSavedResumeAttemptId] = useState(null);

  // Theme Management: Corporate Light (White & Blue) by default, togglable to Dark
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('aptitude_theme') || 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('aptitude_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Synchronize user profile & streak info on initial mount or view change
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

  // Check for any ongoing unfinished attempt stored in localStorage
  useEffect(() => {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('aptitude_test_session_')) {
          const item = JSON.parse(localStorage.getItem(key));
          if (item?.attemptId) {
            setSavedResumeAttemptId(item.attemptId);
            break;
          }
        }
      }
    } catch (e) {
      console.warn('Error reading localStorage session:', e);
    }
  }, []);

  // Launch a new test
  const handleStartTest = async (testId) => {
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

  // View results of a past attempt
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

  // Called when test engine completes submission
  const handleTestSubmitted = (result) => {
    setLastResultData(result);
    setActiveTestAttempt(null);
    setSavedResumeAttemptId(null);
    setCurrentView('result');
    syncUserMetrics();
  };

  // Handle Authentication Completion — Admin lands on Admin Portal; Students ALWAYS land on Dashboard
  const handleAuthSuccess = (user, isNewUser = false) => {
    setCurrentUser(user);
    if (user?.full_name) {
      setCandidateName(user.full_name);
    }
    setUserStreak(user?.current_streak || 0);
    if (user?.role === 'admin') {
      setInitialProfileEdit(false);
      setCurrentView('admin');
      return;
    }
    if (isNewUser) {
      setProfilePromptDismissed(false);
      try {
        localStorage.removeItem('aptitude_profile_prompt_dismissed');
      } catch {
        // ignore storage errors
      }
    }
    setInitialProfileEdit(false);
    setCurrentView('dashboard');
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

  // Logout Handler
  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setCandidateName('Candidate');
    setUserStreak(0);
    setInitialProfileEdit(false);
    setCurrentView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Authentication Gate: If not logged in on first visit, show Login/Signup Modal */}
      {!currentUser && (
        <AuthModal 
          onAuthSuccess={handleAuthSuccess} 
          isGate={true} 
        />
      )}

      {/* Show sidebar & mobile nav on all pages except active distraction-free test */}
      {currentView !== 'active_test' && (
        <Navbar 
          currentView={currentView} 
          setCurrentView={setCurrentView} 
          streak={userStreak}
          theme={theme}
          onToggleTheme={toggleTheme}
          candidateName={candidateName}
          onLogout={handleLogout}
          isAdmin={isAdmin}
        />
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Main Dynamic Viewport */}
        <main className="flex-1 pb-20 md:pb-8">
          {currentView === 'dashboard' && needsProfileCompletion && (
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>Complete Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDismissProfilePrompt}
                    aria-label="Dismiss profile reminder"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {currentView === 'dashboard' && (
            <Dashboard 
              onStartTest={handleStartTest} 
              onSelectAttempt={handleSelectPastAttempt} 
              onNavigateView={setCurrentView}
              currentUser={currentUser}
              userId={currentUser?.id}
            />
          )}

          {currentView === 'tests' && (
            <TestList onStartTest={handleStartTest} />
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

          {currentView === 'admin' && isAdmin && (
            <AdminPortal />
          )}

          {currentView === 'admin' && !isAdmin && (
            <Dashboard 
              onStartTest={handleStartTest} 
              onSelectAttempt={handleSelectPastAttempt} 
              onNavigateView={setCurrentView}
              currentUser={currentUser}
              userId={currentUser?.id}
            />
          )}

          {currentView === 'profile' && (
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

        {/* Minimal Footer */}
        {currentView !== 'active_test' && (
          <footer className="border-t border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 py-4 mb-16 md:mb-0 text-xs text-zinc-500 dark:text-zinc-400 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-zinc-800 dark:text-zinc-200">KauraHub Aptitude</span>
                <span>&bull;</span>
                <span>Campus Placement Preparation</span>
              </div>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                API Sync Active
              </span>
            </div>
          </footer>
        )}
      </div>

    </div>
  );
}
