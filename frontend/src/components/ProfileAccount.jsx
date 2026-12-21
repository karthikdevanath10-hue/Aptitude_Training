import React, { useState, useEffect } from 'react';
import { 
  Award, Calendar, Check, CheckCircle2, ChevronRight, Clock, 
  Download, Edit3, Flame, HelpCircle, RefreshCw, RotateCcw, 
  Save, Shield, ShieldAlert, Sparkles, Target, Trash2, User, 
  Building, GraduationCap, Mail, AlertTriangle, Tag
} from 'lucide-react';
import { 
  getUserProfile, updateUserProfile, resetAccountProgress, 
  freezeStreak, getDashboardData 
} from '../services/dataService';
import { downloadJson, submitSupportTicket } from '../utils/platformOpsStorage';

const AVAILABLE_COMPANIES = [
  'TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon', 
  'Cognizant', 'Capgemini', 'Google', 'Microsoft', 'Zoho'
];

export default function ProfileAccount({ onSelectAttempt, theme, onToggleTheme, initialEdit = false, currentUser, userId }) {
  const [profile, setProfile] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(initialEdit);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetting, setResetting] = useState(false);

  const targetUserId = userId || currentUser?.id;

  // Form fields
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    degree: '',
    college: '',
    batch: '',
    srn: '',
    target_companies: []
  });

  const loadData = async () => {
    try {
      const [prof, dash] = await Promise.all([
        getUserProfile(targetUserId),
        getDashboardData(targetUserId)
      ]);
      setProfile(prof);
      setDashboardData(dash);
      setFormData({
        full_name: prof?.full_name || currentUser?.full_name || '',
        email: prof?.email || currentUser?.email || '',
        degree: prof?.degree || '',
        college: prof?.college || '',
        batch: prof?.batch || '',
        srn: prof?.srn || '',
        target_companies: Array.isArray(prof?.target_companies) 
          ? prof.target_companies 
          : (typeof prof?.target_companies === 'string' && prof.target_companies 
              ? prof.target_companies.split(',') 
              : ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'])
      });
      setLoading(false);
    } catch (err) {
      console.error('Failed to load profile data:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [targetUserId]);

  const handleCompanyToggle = (company) => {
    if (!isEditing) return;
    setFormData(prev => {
      const current = prev.target_companies || [];
      if (current.includes(company)) {
        return { ...prev, target_companies: current.filter(c => c !== company) };
      } else {
        return { ...prev, target_companies: [...current, company] };
      }
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateUserProfile(formData, targetUserId);
      setProfile(updated);
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert('Error saving profile: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStreakFreeze = async () => {
    try {
      const res = await freezeStreak(targetUserId);
      alert(res.message || 'Streak protection activated for today!');
      loadData();
    } catch (err) {
      alert(err.message || 'No streak freezes available');
    }
  };

  const handleResetAccount = async () => {
    setResetting(true);
    try {
      await resetAccountProgress(targetUserId);
      setShowResetModal(false);
      setResetting(false);
      alert('All test attempts, metrics, and streaks have been reset.');
      loadData();
    } catch (err) {
      alert('Failed to reset: ' + err.message);
      setResetting(false);
    }
  };

  const handleExportData = () => {
    const exportObject = {
      profile,
      dashboardMetrics: dashboardData?.metrics,
      recentAttempts: dashboardData?.recent_attempts,
      activityGrid: dashboardData?.activity_grid,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(exportObject, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Aptitude_Candidate_Transcript_${profile?.full_name?.replace(/\s+/g, '_') || 'Alex'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold">Loading Candidate Profile...</p>
        </div>
      </div>
    );
  }

  const currentStreak = profile?.current_streak || 0;
  const longestStreak = profile?.longest_streak || 0;
  const freezes = profile?.streak_freezes !== undefined ? profile.streak_freezes : 1;
  const stats = profile?.stats || dashboardData?.metrics || {};
  const recentAttempts = dashboardData?.recent_attempts || [];
  const readiness = dashboardData?.company_readiness || [];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      
      {/* Toast alert on save */}
      {saveSuccess && (
        <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 px-4 py-3 rounded-2xl flex items-center space-x-2 text-xs sm:text-sm font-bold shadow-xs">
          <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Profile updated successfully! All recruitment targets are synchronized.</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-950 text-white border border-blue-700/40 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
          <div className="flex items-center space-x-3.5 sm:space-x-4">
            <div className="w-14 h-14 sm:w-20 sm:h-20 shrink-0 rounded-2xl bg-gradient-to-tr from-blue-500 to-sky-400 border-2 border-white/20 flex items-center justify-center shadow-lg text-white font-black text-xl sm:text-3xl">
              {(profile?.full_name || currentUser?.full_name || 'Candidate').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-3xl font-black tracking-tight truncate">{profile?.full_name || currentUser?.full_name || 'Candidate'}</h1>
                <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider bg-white/20 text-blue-100 border border-white/20 shrink-0">
                  {profile?.role || 'Candidate'}
                </span>
              </div>
              <p className="text-blue-100/90 text-xs sm:text-sm mt-0.5 font-medium flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span>{formData.degree || 'Degree & Specialization'}</span>
                <span>&bull;</span>
                <span className="truncate">{formData.college || 'College / University'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex-1 sm:flex-initial justify-center px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer backdrop-blur"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(false)}
                className="flex-1 sm:flex-initial justify-center px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
            )}

            <button
              onClick={handleExportData}
              className="flex-1 sm:flex-initial justify-center px-4 py-2.5 rounded-xl bg-white text-blue-900 hover:bg-blue-50 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4 text-blue-900" />
              <span>Export Record</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Profile Form / Details & Streak Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Academic & Candidate Information (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Academic & Placement Profile</h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                {isEditing ? 'Editing Mode' : 'Verified Candidate Record'}
              </span>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Full Legal Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={formData.full_name}
                      onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-75 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Official Campus Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      disabled={!isEditing}
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-75 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Degree & Specialization</label>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={formData.degree}
                      onChange={e => setFormData({ ...formData, degree: e.target.value })}
                      placeholder="e.g. B.Tech Computer Science"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-75 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">College / University</label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={formData.college}
                      onChange={e => setFormData({ ...formData, college: e.target.value })}
                      placeholder="e.g. National Institute of Technology"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-75 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Graduation Batch Year</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData.batch}
                    onChange={e => setFormData({ ...formData, batch: e.target.value })}
                    placeholder="2026"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-75 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Student Registration Number (SRN)
                    </label>
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 px-1.5 py-0.5 rounded">
                      Optional
                    </span>
                  </div>
                  <div className="relative">
                    <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={formData.srn}
                      onChange={e => setFormData({ ...formData, srn: e.target.value })}
                      placeholder="e.g. PES1UG22CS001 (Optional)"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white disabled:opacity-75 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Target Recruiting Companies */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Target Recruitment Drives {isEditing && <span className="text-blue-600 dark:text-blue-400 font-normal">(Click to toggle)</span>}
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_COMPANIES.map(comp => {
                    const isSelected = formData.target_companies?.includes(comp);
                    return (
                      <button
                        key={comp}
                        type="button"
                        onClick={() => handleCompanyToggle(comp)}
                        disabled={!isEditing}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        } ${isEditing ? 'cursor-pointer hover:scale-105' : 'cursor-default'}`}
                      >
                        {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                        {comp}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isEditing && (
                <div className="pt-4 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : 'Save Profile'}</span>
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Target Company Placement Readiness */}
          <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Corporate Readiness Index</h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Passing Standard: 70%+</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {readiness.map((item, idx) => (
                <div 
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">{item.company_name}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.readiness_percentage >= 75
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        item.readiness_percentage >= 75 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${item.readiness_percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{item.questions_answered} Solved</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{item.readiness_percentage}% Index</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Streak Stats, Badges & Danger Zone (1 col) */}
        <div className="space-y-6">
          
          {/* Streak Status Card */}
          <div className="card-live bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Active Streak Engine</h3>
              </div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                Live Daily
              </span>
            </div>

            <div className="flex items-center justify-around py-2">
              <div className="text-center">
                <div className="text-3xl font-black text-amber-500 flex items-center justify-center gap-1">
                  <span>{currentStreak}</span>
                  <Flame className="w-5 h-5 fill-amber-500 inline" />
                </div>
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">Current Streak</div>
                <div className="text-[10px] text-slate-400">Consecutive Days</div>
              </div>

              <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-800" />

              <div className="text-center">
                <div className="text-3xl font-black text-blue-600 dark:text-blue-400">
                  {longestStreak}
                </div>
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">Personal Best</div>
                <div className="text-[10px] text-slate-400">All-time Record</div>
              </div>
            </div>

            {/* Streak Freeze Tool */}
            <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-600" />
                  <span>Streak Protection Tokens: {freezes}</span>
                </span>
              </div>
              <p className="text-[11px] text-amber-800 dark:text-amber-300/80 leading-relaxed">
                Tokens preserve your streak if you miss a study session on heavy exam days.
              </p>
              {freezes > 0 && (
                <button
                  onClick={handleStreakFreeze}
                  className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  Activate Token for Today
                </button>
              )}
            </div>

            {/* Consistency Milestones */}
            <div className="space-y-2.5 pt-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white">Streak Achievements</div>
              
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">🥉</span>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">Bronze Pacer</div>
                    <div className="text-[10px] text-slate-400">3 Days In a Row</div>
                  </div>
                </div>
                <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xs">
                  {currentStreak >= 3 ? 'Unlocked' : `${currentStreak}/3`}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">🥈</span>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">Silver Grinder</div>
                    <div className="text-[10px] text-slate-400">7 Days Consistent</div>
                  </div>
                </div>
                <span className="text-blue-600 dark:text-blue-400 font-extrabold text-xs">
                  {currentStreak >= 7 ? 'Unlocked' : `${currentStreak}/7`}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">🥇</span>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">Gold Campus Veteran</div>
                    <div className="text-[10px] text-slate-400">14 Days Streak</div>
                  </div>
                </div>
                <span className="text-slate-400 font-extrabold text-xs">
                  {currentStreak >= 14 ? 'Unlocked' : `${currentStreak}/14`}
                </span>
              </div>
            </div>
          </div>

          {/* Account Danger Zone */}
          <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 shadow-xs space-y-4 transition-colors">
            <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Account Management</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Reset your assessment attempts, test scorecards, and streaks to restart your campus placement preparation from scratch.
            </p>

            <button
              onClick={() => setShowResetModal(true)}
              className="w-full py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Practice History & Streaks</span>
            </button>
          </div>

        </div>

      </div>

      {/* Full Assessment History Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Candidate Assessment Transcript</h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            {recentAttempts.length} Assessments
          </span>
        </div>

        {recentAttempts.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs sm:text-sm">
            No assessment attempts yet. Start practicing with mock tests to record your performance transcript.
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs">
                    <th className="py-3 px-3 font-semibold">Mock Assessment Title</th>
                    <th className="py-3 px-3 font-semibold">Score (+1.0 / -0.25)</th>
                    <th className="py-3 px-3 font-semibold">Accuracy Index</th>
                    <th className="py-3 px-3 font-semibold">Time Elapsed</th>
                    <th className="py-3 px-3 font-semibold">Status</th>
                    <th className="py-3 px-3 font-semibold text-right">Scorecard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {recentAttempts.map(att => (
                    <tr key={att.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white">{att.test_title}</td>
                      <td className="py-3.5 px-3 font-extrabold text-blue-600 dark:text-blue-400">{att.score} pts</td>
                      <td className="py-3.5 px-3 font-bold text-emerald-600 dark:text-emerald-400">{att.accuracy_percentage}%</td>
                      <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                        {Math.floor((att.total_time_spent_seconds || 0) / 60)}m {(att.total_time_spent_seconds || 0) % 60}s
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          {att.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <button
                          onClick={() => onSelectAttempt(att.id)}
                          className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-bold inline-flex items-center space-x-1 cursor-pointer"
                        >
                          <span>View Scorecard</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Native Card View */}
            <div className="md:hidden space-y-3">
              {recentAttempts.map(att => (
                <div 
                  key={att.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-slate-900 dark:text-white text-xs leading-snug">
                      {att.test_title}
                    </h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0">
                      {att.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Score</span>
                      <span className="text-xs font-black text-blue-600 dark:text-blue-400">{att.score} pts</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Accuracy</span>
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">{att.accuracy_percentage}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Time</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        {Math.floor((att.total_time_spent_seconds || 0) / 60)}m {(att.total_time_spent_seconds || 0) % 60}s
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectAttempt(att.id)}
                    className="w-full py-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer transition-colors"
                  >
                    <span>View Scorecard Analysis</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Privacy & Data Portability Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#0071e3]" />
            <span>Your Data &amp; Privacy</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Export a copy of your profile &amp; analytics anytime, or submit an account deletion request.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              downloadJson(`aptitudex-my-data-${new Date().toISOString().slice(0, 10)}.json`, {
                exportedAt: new Date().toISOString(),
                profile,
                dashboardData,
              });
            }}
            className="px-4 py-2 rounded-full bg-[#f5f5f7] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#1d1d1f] dark:text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export My Data</span>
          </button>
          <button
            type="button"
            onClick={() => {
              submitSupportTicket({
                name: profile?.full_name || currentUser?.full_name || 'Student',
                email: profile?.email || currentUser?.email || '',
                category: 'Account / Data Request',
                message: 'User requested permanent account & data deletion from Profile settings.',
                userId: targetUserId,
              });
              alert('Your account deletion request has been submitted to the admin team.');
            }}
            className="px-4 py-2 rounded-full bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Request Deletion</span>
          </button>
        </div>
      </div>

      {/* Confirmation Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center space-x-3 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Reset Account Practice Data?</h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              This will permanently delete all past mock test attempts, accuracy calculations, daily activity cells, and reset your active streak back to 0. This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3 pt-3">
              <button
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleResetAccount}
                disabled={resetting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                {resetting ? 'Resetting...' : 'Yes, Reset Everything'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
