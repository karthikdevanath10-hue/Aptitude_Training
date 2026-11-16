import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import TestList from './components/TestList';
import TestEngine from './components/TestEngine';
import ResultReport from './components/ResultReport';
import AdminPortal from './components/AdminPortal';
import ProfileAccount from './components/ProfileAccount';
import { startTestSession, getAttemptResults, getDashboardData, getTests } from './services/dataService';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'tests' | 'active_test' | 'result' | 'admin' | 'profile'
  const [activeTestAttempt, setActiveTestAttempt] = useState(null);
  const [lastResultData, setLastResultData] = useState(null);
  const [userStreak, setUserStreak] = useState(5);
  const [candidateName, setCandidateName] = useState('Alex Sharma');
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

  // Synchronize user profile & streak info on initial mount
  const syncUserMetrics = async () => {
    try {
      const data = await getDashboardData();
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
    syncUserMetrics();
  }, [currentView]);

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
      const attemptData = await startTestSession(targetTestId);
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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 selection:bg-blue-600 selection:text-white">
      
      {/* Show navigation bar on all pages except active distraction-free test */}
      {currentView !== 'active_test' && (
        <Navbar 
          currentView={currentView} 
          setCurrentView={setCurrentView} 
          streak={userStreak}
          theme={theme}
          onToggleTheme={toggleTheme}
          candidateName={candidateName}
        />
      )}

      {/* Main Dynamic Viewport */}
      <main className="flex-1">
        {currentView === 'dashboard' && (
          <Dashboard 
            onStartTest={handleStartTest} 
            onSelectAttempt={handleSelectPastAttempt} 
            onNavigateView={setCurrentView}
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
          />
        )}

        {currentView === 'result' && (
          <ResultReport
            resultData={lastResultData}
            onBackToDashboard={() => setCurrentView('dashboard')}
            onRetake={() => handleStartTest(lastResultData?.test_id)}
          />
        )}

        {currentView === 'admin' && (
          <AdminPortal />
        )}

        {currentView === 'profile' && (
          <ProfileAccount
            onSelectAttempt={handleSelectPastAttempt}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        )}
      </main>

      {/* Persistent Corporate Footer */}
      {currentView !== 'active_test' && (
        <footer className="border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 py-6 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-blue-700 dark:text-blue-400">Aptitude Training</span>
              <span>&bull;</span>
              <span>Corporate Campus Recruitment Platform</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                Full-Stack Sync Active (SQLite / Local Offline Fallback)
              </span>
            </div>
          </div>
        </footer>
      )}

    </div>
  );
}
