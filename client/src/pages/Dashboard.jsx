import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import config from '../config';
import {
  BookOpen,
  CheckCircle,
  Play,
  Award,
  ArrowRight,
  Clock,
  Layers,
  FileText,
  Zap,
  TrendingUp,
  Flame,
  Check,
  ChevronRight
} from 'lucide-react';
import VideoPlayer from '../components/VideoPlayer';
import { DashboardSkeleton } from '../components/Skeleton';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  // ── Local UI state ──
  const [selectedCourseId, setSelectedCourseId] = useState(location.state?.courseId || null);
  const [activeModule, setActiveModule] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'notes'
  const [userNote, setUserNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  // ── Heartbeat Ping: Send periodic ping to keep lastActive updated ──────
  useEffect(() => {
    apiFetch('/api/learner/ping', { method: 'POST' }).catch(() => { });
    const interval = setInterval(() => {
      apiFetch('/api/learner/ping', { method: 'POST' }).catch(() => { });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // ── Load & Save Notes from LocalStorage per active module ─────────────
  useEffect(() => {
    if (activeModule?.moduleId) {
      const saved = localStorage.getItem(`navilearn_notes_${activeModule.moduleId}`);
      setUserNote(saved || '');
      setNoteSaved(false);
    }
  }, [activeModule?.moduleId]);

  const handleNoteChange = (text) => {
    setUserNote(text);
    if (activeModule?.moduleId) {
      localStorage.setItem(`navilearn_notes_${activeModule.moduleId}`, text);
      setNoteSaved(true);
      setTimeout(() => setNoteSaved(false), 2000);
    }
  };

  // ── Query: Fetch all enrolled courses ──────────────────────────────────
  const {
    data: enrollments = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['enrollments'],
    queryFn: async () => {
      const data = await apiFetch('/api/learner/courses');
      return data.filter(c => c.status !== 'Not Enrolled');
    },
    select: (enrolled) => {
      if (!selectedCourseId && enrolled.length > 0) {
        const firstActive = enrolled.find(c => c.status === 'Active' || c.status === 'Completed');
        if (firstActive) {
          setTimeout(() => setSelectedCourseId(firstActive._id), 0);
        }
      }
      return enrolled;
    },
  });

  const selectedCourse = enrollments.find(c => c._id === selectedCourseId) || null;

  // ── Query: Fetch timeline / learning path for the selected course ──────
  const {
    data: timelineData,
    isLoading: pathLoading,
  } = useQuery({
    queryKey: ['timeline', selectedCourseId],
    queryFn: () => apiFetch(`/api/learner/courses/${selectedCourseId}/path`),
    enabled: !!selectedCourseId && (selectedCourse?.status === 'Active' || selectedCourse?.status === 'Completed'),
  });

  // Auto-select the first active uncompleted module on load or course change
  useEffect(() => {
    if (timelineData?.path && !activeModule) {
      const firstActive = timelineData.path.find(m => !m.shouldSkip && !m.isCompleted);
      const fallback = timelineData.path.find(m => !m.shouldSkip);
      setActiveModule(firstActive || fallback || null);
    }
  }, [timelineData, activeModule]);

  // Dynamic progress percentage
  const activeModules = timelineData?.path.filter(m => !m.shouldSkip) || [];
  const completedModules = activeModules.filter(m => m.isCompleted);
  const progressPercent = activeModules.length > 0
    ? Math.round((completedModules.length / activeModules.length) * 100)
    : 0;

  // ── SSE Stream for reactive multi-device progress sync ─────────────────
  useEffect(() => {
    if (!selectedCourseId || selectedCourse?.status !== 'Active') return;

    const token = localStorage.getItem('accessToken');
    const sseUrl = `${config.API_URL}/api/learner/courses/${selectedCourseId}/progress-stream?token=${token}`;
    const eventSource = new EventSource(sseUrl);

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.triggerRefetch) {
          queryClient.invalidateQueries({ queryKey: ['timeline', selectedCourseId] });
          queryClient.invalidateQueries({ queryKey: ['enrollments'] });
        }
      } catch (err) {
        console.error('Error parsing SSE event data:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('SSE Connection Error:', err);
    };

    return () => {
      eventSource.close();
    };
  }, [selectedCourseId, selectedCourse?.status, queryClient]);

  // ── Mutation: Mark a module as complete ─────────────────────────────────
  const completeMutation = useMutation({
    mutationFn: (moduleId) =>
      apiFetch(`/api/learner/courses/${selectedCourseId}/modules/${moduleId}/complete`, {
        method: 'POST',
      }),
    onSuccess: (data, moduleId) => {
      queryClient.invalidateQueries({ queryKey: ['timeline', selectedCourseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });

      // Trigger celebratory micro-interaction
      try {
        confetti({
          particleCount: 85,
          spread: 70,
          origin: { y: 0.8 },
          colors: ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b'],
        });
      } catch {
        // Ignore confetti errors in restricted environments
      }

      toast.success('Module marked as complete', {
        description: 'Progress updated in your adaptive pathway.',
      });

      // Advance to next uncompleted module automatically
      if (timelineData?.path) {
        const remaining = timelineData.path.filter(m => !m.shouldSkip && !m.isCompleted && m.moduleId !== moduleId);
        if (remaining.length > 0) {
          setActiveModule(remaining[0]);
        }
      }
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to update progress');
    },
  });

  const handleCourseSelect = (course) => {
    setSelectedCourseId(course._id);
    setActiveModule(null);
  };

  const handleMarkComplete = (moduleId) => {
    completeMutation.mutate(moduleId);
  };

  // ── Loading state with Shimmer Skeletons ─────────────────────────────────
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* ── Top Header / Command Center ── */}
      <div className="bg-slate-900 rounded-2xl p-6 sm:p-7 border border-slate-800 shadow-sm text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-md bg-indigo-950/80 text-indigo-300 border border-indigo-800/80 text-[11px] font-mono font-medium tracking-wide">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>ADAPTIVE LEARNING PATH</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Welcome back, {user?.name || 'Learner'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl font-normal leading-relaxed">
              Curriculum personalized from your onboarding assessment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/courses')}
              className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors shadow-xs cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-slate-400" />
              <span>Browse Catalog</span>
            </button>

            {selectedCourse && (
              <div className="inline-flex items-center space-x-2.5 bg-slate-800/90 border border-slate-700 px-3.5 py-2 rounded-xl">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                <span className="text-xs font-mono font-semibold text-slate-200">
                  {progressPercent}% Path Mastery
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-sm text-red-700 font-medium">
          {error.message}
        </div>
      )}

      {enrollments.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4">
            <BookOpen className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">No active course enrollments</h2>
          <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto mb-6">
            Enroll in an adaptive course to take your baseline assessment and receive a tailored learning path.
          </p>
          <button
            onClick={() => navigate('/courses')}
            className="inline-flex items-center space-x-2 bg-indigo-600 text-white font-semibold text-sm px-6 py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
          >
            <span>Explore Course Catalog</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* ── Left Sidebar: Course Selector ── */}
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Your Enrolled Courses
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {enrollments.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {enrollments.map((enrollment) => {
                const isSelected = selectedCourseId === enrollment._id;
                return (
                  <button
                    key={enrollment._id}
                    onClick={() => handleCourseSelect(enrollment)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden ${isSelected
                        ? 'border-indigo-600 bg-white shadow-md shadow-indigo-500/5 ring-2 ring-indigo-500/10'
                        : 'border-slate-200/80 hover:border-indigo-300 hover:bg-white/80 bg-white/50'
                      }`}
                  >
                    {isSelected && (
                      <div className="absolute top-0 left-0 bottom-0 w-1 bg-indigo-600" />
                    )}
                    <div className="pl-1 space-y-2">
                      <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                        {enrollment.title}
                      </h4>
                      <div className="flex items-center justify-between text-xs">
                        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${enrollment.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                            : enrollment.status === 'Completed'
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/60'
                              : 'bg-amber-50 text-amber-700 border border-amber-200/60'
                          }`}>
                          {enrollment.status}
                        </span>
                        <ChevronRight className={`h-4 w-4 ${isSelected ? 'text-indigo-600' : 'text-slate-300'}`} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Main Panel ── */}
          <div className="lg:col-span-3 space-y-8">
            {/* If Assessment is Pending */}
            {selectedCourse && selectedCourse.status === 'Onboarding' && (
              <div className="bg-white rounded-3xl border border-amber-200 p-8 sm:p-10 shadow-sm text-center relative overflow-hidden">
                <div className="h-16 w-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 mb-4 animate-pulse">
                  <Layers className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Onboarding Assessment Pending</h3>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto mb-6">
                  Complete the quick onboarding assessment so NaviLearn can tailor your syllabus, bypassing topics you already know to save your valuable time.
                </p>
                <button
                  onClick={() => navigate(`/courses/${selectedCourse._id}/assessment`)}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  Start Onboarding Assessment
                </button>
              </div>
            )}

            {/* Active / Completed Course View */}
            {selectedCourse && (selectedCourse.status === 'Active' || selectedCourse.status === 'Completed') && (
              <div className="space-y-8">
                {/* ── Visual Progress Header Card ── */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
                    <div>
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                        Path Progress
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">
                        {completedModules.length} of {activeModules.length} active topics mastered
                      </h3>
                    </div>
                    <div className="flex items-center space-x-2 self-start sm:self-auto">
                      <span className="text-xl font-mono font-bold text-indigo-600">
                        {progressPercent}%
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {pathLoading ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
                    <div className="animate-spin h-7 w-7 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto" />
                    <p className="text-xs font-medium text-slate-500">Syncing adaptive pathway...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* ── Left 2 Columns: Video Cinema & Study Workspace ── */}
                    <div className="lg:col-span-2 space-y-6">
                      {/* Onboarding Assessment Summary */}
                      {timelineData && (() => {
                        const skippedList = timelineData.path.filter(m => m.shouldSkip);
                        const timeSaved = skippedList.reduce((acc, m) => acc + (m.duration || 0), 0);
                        return (
                          <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <div className="flex items-center space-x-2.5 min-w-0">
                              <div className="h-6 w-6 rounded-md bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 shrink-0">
                                <Layers className="h-3.5 w-3.5" />
                              </div>
                              <p className="text-slate-300 truncate">
                                <span className="font-semibold text-white">Onboarding Summary:</span>{' '}
                                {activeModules.length} core topics assigned · {skippedList.length} bypassed ({timeSaved}m saved).
                              </p>
                            </div>
                            <span className="font-mono text-[11px] text-emerald-400 font-medium shrink-0 self-start sm:self-auto">
                              Active Course
                            </span>
                          </div>
                        );
                      })()}

                      {activeModule ? (
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                          {/* 16:9 Cinema Container */}
                          <div className="aspect-video w-full bg-slate-950 overflow-hidden relative">
                            <VideoPlayer url={activeModule.contentUrl} title={activeModule.title} />
                          </div>

                          {/* Workspace Navigation Bar */}
                          <div className="p-6 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <div className="flex items-center space-x-2 mb-1.5">
                                  <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                                    {activeModule.difficulty}
                                  </span>
                                  <span className="flex items-center space-x-1 text-xs text-slate-500 font-mono">
                                    <Clock className="h-3 w-3 text-slate-400" />
                                    <span>{activeModule.duration}m</span>
                                  </span>
                                </div>
                                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                                  {activeModule.title}
                                </h2>
                              </div>

                              {/* Completion Action */}
                              <div>
                                {activeModule.shouldSkip ? (
                                  <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                                    <Award className="h-3.5 w-3.5" />
                                    <span>Fast-Tracked (Mastered)</span>
                                  </div>
                                ) : activeModule.isCompleted ? (
                                  <div className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                                    <span>Completed</span>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleMarkComplete(activeModule.moduleId)}
                                    disabled={completeMutation.isPending}
                                    className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-4 py-2 rounded-lg transition-colors shadow-xs cursor-pointer disabled:opacity-50"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>{completeMutation.isPending ? 'Updating...' : 'Mark as Complete'}</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* ── Interactive Workspace Tabs ── */}
                            <div className="border-b border-slate-100 flex items-center space-x-6">
                              <button
                                onClick={() => setActiveTab('overview')}
                                className={`pb-2.5 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer border-b-2 flex items-center space-x-1.5 ${activeTab === 'overview'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                                  }`}
                              >
                                <Layers className="h-3.5 w-3.5" />
                                <span>Overview</span>
                              </button>
                              <button
                                onClick={() => setActiveTab('notes')}
                                className={`pb-2.5 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer border-b-2 flex items-center space-x-1.5 ${activeTab === 'notes'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                                  }`}
                              >
                                <FileText className="h-3.5 w-3.5" />
                                <span>Study Notes</span>
                                {userNote && (
                                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                                )}
                              </button>
                            </div>

                            {/* Tab Content: Overview */}
                            {activeTab === 'overview' && (
                              <div className="space-y-4">
                                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                                  {activeModule.contentText}
                                </p>
                              </div>
                            )}

                            {/* Tab Content: Notes */}
                            {activeTab === 'notes' && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                                  <span>Personal notes for this lesson:</span>
                                  {noteSaved && (
                                    <span className="text-emerald-600 font-semibold flex items-center space-x-1">
                                      <Check className="h-3 w-3" />
                                      <span>Saved</span>
                                    </span>
                                  )}
                                </div>
                                <textarea
                                  value={userNote}
                                  onChange={(e) => handleNoteChange(e.target.value)}
                                  placeholder="Type code snippets, reminders, or insights here... (auto-saved locally)"
                                  rows={5}
                                  className="w-full p-3.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono bg-slate-50/50 text-slate-800"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-3">
                          <Award className="h-10 w-10 text-indigo-600 mx-auto" />
                          <h3 className="text-base font-bold text-slate-900">All Modules Completed</h3>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            You have completed all active modules in this track.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* ── Right Column: Learning Path Stepper & Steering Substrate ── */}
                    <div className="lg:col-span-1 space-y-5 sticky top-6">
                      {timelineData && (() => {
                        const activeList = timelineData.path.filter(m => !m.shouldSkip);
                        const skippedList = timelineData.path.filter(m => m.shouldSkip);

                        return (
                          <div className="space-y-5">
                            {/* Roadmap Stepper */}
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div>
                                  <h3 className="text-sm font-bold text-slate-900">
                                    Learning Roadmap
                                  </h3>
                                  <p className="text-[11px] text-slate-400">
                                    {completedModules.length} of {activeList.length} completed
                                  </p>
                                </div>
                                <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">
                                  {Math.round((completedModules.length / (activeList.length || 1)) * 100)}%
                                </span>
                              </div>

                              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                                {activeList.map((module, idx) => {
                                  const isCurrentlyActive = activeModule?.moduleId === module.moduleId;

                                  return (
                                    <button
                                      key={module.moduleId}
                                      onClick={() => setActiveModule(module)}
                                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${isCurrentlyActive
                                          ? 'border-indigo-600 bg-indigo-50/50 shadow-xs ring-1 ring-indigo-500/20'
                                          : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/60 bg-white'
                                        }`}
                                    >
                                      <div className="flex items-center space-x-2.5 min-w-0">
                                        <div
                                          className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 transition-colors ${module.isCompleted
                                              ? 'bg-emerald-500 text-white'
                                              : isCurrentlyActive
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-slate-100 text-slate-500'
                                            }`}
                                        >
                                          {module.isCompleted ? (
                                            <Check className="h-3 w-3 stroke-[3]" />
                                          ) : (
                                            idx + 1
                                          )}
                                        </div>
                                        <span className={`text-xs font-medium truncate ${isCurrentlyActive ? 'text-indigo-950 font-bold' : 'text-slate-700'
                                          }`}>
                                          {module.title}
                                        </span>
                                      </div>

                                      <span className="font-mono text-[10px] text-slate-400 shrink-0">
                                        {module.duration}m
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Fast-Tracked (Bypassed) Skills & Direct Steering Controls */}
                            {skippedList.length > 0 && (
                              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                                  <div className="flex items-center space-x-2">
                                    <div className="h-5 w-5 rounded bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                                      <Award className="h-3 w-3" />
                                    </div>
                                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                                      Fast-Tracked Skills ({skippedList.length})
                                    </h4>
                                  </div>
                                </div>

                                <p className="text-[11px] text-slate-500 leading-relaxed">
                                  Bypassed based on your onboarding assessment scores. You can study or reinforce any topic below at any time.
                                </p>

                                <div className="space-y-2">
                                  {skippedList.map((module) => {
                                    const isCurrentlyActive = activeModule?.moduleId === module.moduleId;

                                    return (
                                      <div
                                        key={module.moduleId}
                                        className={`p-2.5 rounded-xl border text-xs transition-all ${isCurrentlyActive
                                            ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-500/20'
                                            : 'border-slate-100 bg-slate-50/50'
                                          }`}
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-medium text-slate-700 truncate">
                                            {module.title}
                                          </span>
                                          <button
                                            onClick={() => setActiveModule(module)}
                                            className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 text-slate-600 transition-colors shrink-0 cursor-pointer shadow-2xs"
                                            title="Load this bypassed lesson into the cinema player"
                                          >
                                            Study Anyway
                                          </button>
                                        </div>
                                        {module.reason && (
                                          <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 font-mono">
                                            {module.reason}
                                          </p>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
