import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import config from '../config';
import {
  BookOpen,
  CheckCircle,
  Play,
  Sparkles,
  Award,
  ArrowRight,
  Clock,
  Layers,
  FileText,
  Lightbulb,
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
  const queryClient = useQueryClient();

  // ── Local UI state ──
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [activeModule, setActiveModule] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'notes' | 'insights'
  const [userNote, setUserNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  // ── Heartbeat Ping: Send periodic ping to keep lastActive updated ──────
  useEffect(() => {
    apiFetch('/api/learner/ping', { method: 'POST' }).catch(() => {});
    const interval = setInterval(() => {
      apiFetch('/api/learner/ping', { method: 'POST' }).catch(() => {});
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
      } catch (e) {}

      toast.success('Module marked as complete! 🎉', {
        description: 'Keep up the great momentum! Learning path updated in real-time.',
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
      {/* ── Top Header / Command Center Welcome ── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl text-white">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-64 h-64 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/20 text-indigo-300 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              <span>AI-Curated Adaptive Path</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome back, {user?.name || 'Learner'} 👋
            </h1>
            <p className="text-sm text-slate-300/90 max-w-xl">
              Your personalized curriculum continuously adapts based on your assessments and demonstrated mastery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/courses')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/15 backdrop-blur-md transition-all shadow-xs cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-indigo-300" />
              <span>Browse Catalog</span>
            </button>

            {selectedCourse && (
              <div className="inline-flex items-center space-x-2.5 bg-indigo-600/30 border border-indigo-500/30 px-4 py-2 rounded-xl">
                <Flame className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-bold text-indigo-200">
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
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden ${
                      isSelected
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
                        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${
                          enrollment.status === 'Active'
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
                  <Sparkles className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Diagnostic Assessment Pending</h3>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto mb-6">
                  Complete the quick diagnostic test so NaviLearn's AI can tailor your syllabus, bypassing topics you already know to save your valuable time.
                </p>
                <button
                  onClick={() => navigate(`/courses/${selectedCourse._id}/assessment`)}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  Start Diagnostic Assessment
                </button>
              </div>
            )}

            {/* Active / Completed Course View */}
            {selectedCourse && (selectedCourse.status === 'Active' || selectedCourse.status === 'Completed') && (
              <div className="space-y-8">
                {/* ── Visual Progress Header Card ── */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                        Personalized Path Progress
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                        {completedModules.length} of {activeModules.length} active topics mastered
                      </h3>
                    </div>
                    <div className="flex items-center space-x-2 self-start sm:self-auto">
                      <span className="text-2xl font-extrabold text-indigo-600">
                        {progressPercent}%
                      </span>
                    </div>
                  </div>

                  {/* Enhanced Progress Bar */}
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5">
                    <div
                      className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 h-full rounded-full transition-all duration-700 ease-out shadow-xs"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {pathLoading ? (
                  <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-3">
                    <div className="animate-spin h-8 w-8 border-3 border-indigo-600 border-t-transparent rounded-full mx-auto" />
                    <p className="text-sm font-medium text-slate-500">Syncing adaptive pathway...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* ── Left 2 Columns: Video Cinema & Study Workspace ── */}
                    <div className="lg:col-span-2 space-y-8">
                      {activeModule ? (
                        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden">
                          {/* 16:9 Cinema Container */}
                          <div className="aspect-video w-full bg-slate-950 overflow-hidden relative">
                            <VideoPlayer url={activeModule.contentUrl} title={activeModule.title} />
                          </div>

                          {/* Workspace Navigation Bar */}
                          <div className="p-6 sm:p-7 space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <div className="flex items-center space-x-2 mb-1.5">
                                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                                    {activeModule.difficulty}
                                  </span>
                                  <span className="flex items-center space-x-1 text-xs text-slate-500">
                                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                                    <span>{activeModule.duration} mins</span>
                                  </span>
                                </div>
                                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                                  {activeModule.title}
                                </h2>
                              </div>

                              {/* Completion Action */}
                              <div>
                                {activeModule.shouldSkip ? (
                                  <div className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                                    <Award className="h-4 w-4" />
                                    <span>AI Mastered (Bypassed)</span>
                                  </div>
                                ) : activeModule.isCompleted ? (
                                  <div className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                                    <span>Completed</span>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleMarkComplete(activeModule.moduleId)}
                                    disabled={completeMutation.isPending}
                                    className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-indigo-600/25 hover:shadow-md cursor-pointer disabled:opacity-50"
                                  >
                                    <Check className="h-4 w-4" />
                                    <span>{completeMutation.isPending ? 'Updating...' : 'Mark Module as Complete'}</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* ── Interactive Workspace Tabs ── */}
                            <div className="border-b border-slate-100 flex items-center space-x-6">
                              <button
                                onClick={() => setActiveTab('overview')}
                                className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border-b-2 flex items-center space-x-1.5 ${
                                  activeTab === 'overview'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                                }`}
                              >
                                <Layers className="h-3.5 w-3.5" />
                                <span>Overview</span>
                              </button>
                              <button
                                onClick={() => setActiveTab('notes')}
                                className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border-b-2 flex items-center space-x-1.5 ${
                                  activeTab === 'notes'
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
                              <button
                                onClick={() => setActiveTab('insights')}
                                className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border-b-2 flex items-center space-x-1.5 ${
                                  activeTab === 'insights'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                                }`}
                              >
                                <Lightbulb className="h-3.5 w-3.5" />
                                <span>AI Key Points</span>
                              </button>
                            </div>

                            {/* Tab Content: Overview */}
                            {activeTab === 'overview' && (
                              <div className="space-y-4">
                                <p className="text-sm text-slate-600 leading-relaxed">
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
                                  className="w-full p-3.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono bg-slate-50/50"
                                />
                              </div>
                            )}

                            {/* Tab Content: AI Key Points */}
                            {activeTab === 'insights' && (
                              <div className="bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100/70 space-y-2.5">
                                <div className="flex items-center space-x-2 text-indigo-900 font-bold text-xs uppercase tracking-wider">
                                  <Sparkles className="h-4 w-4 text-indigo-600" />
                                  <span>Key Algorithm Takeaway</span>
                                </div>
                                <p className="text-xs text-indigo-950/80 leading-relaxed">
                                  Pay close attention to worst-case boundary checks and memory constraints. For technical interviews, be ready to state the exact time and space complexity before writing code.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-3">
                          <Award className="h-12 w-12 text-indigo-500 mx-auto" />
                          <h3 className="text-lg font-bold text-slate-900">All Modules Completed!</h3>
                          <p className="text-sm text-slate-500 max-w-sm mx-auto">
                            You have completed all active modules in this path. Review your fast-tracked skills or check other courses!
                          </p>
                        </div>
                      )}

                      {/* ── Active Course Timeline Stepper ── */}
                      {timelineData && (() => {
                        const activeList = timelineData.path.filter(m => !m.shouldSkip);

                        return (
                          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
                            <div>
                              <h3 className="text-lg font-bold text-slate-900">
                                Your Custom Learning Path
                              </h3>
                              <p className="text-xs text-slate-500 mt-1">
                                Click any topic to load its lesson in the cinema player.
                              </p>
                            </div>

                            <div className="relative border-l-2 border-slate-100 ml-4 space-y-6">
                              {activeList.map((module) => {
                                const isCurrentlyActive = activeModule?.moduleId === module.moduleId;

                                return (
                                  <div key={module.moduleId} className="relative pl-7 group">
                                    {/* Timeline Node Bullet */}
                                    <div
                                      className={`absolute -left-[13px] top-1.5 h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all ${
                                        module.isCompleted
                                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                                          : isCurrentlyActive
                                            ? 'bg-indigo-600 border-indigo-600 text-white ring-4 ring-indigo-100'
                                            : 'bg-white border-slate-300 text-slate-400 group-hover:border-slate-400'
                                      }`}
                                    >
                                      {module.isCompleted ? (
                                        <Check className="h-3 w-3 stroke-[3]" />
                                      ) : (
                                        <Play className="h-2 w-2 fill-current ml-0.5" />
                                      )}
                                    </div>

                                    {/* Interactive Module Card */}
                                    <div
                                      onClick={() => setActiveModule(module)}
                                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                                        isCurrentlyActive
                                          ? 'border-indigo-500 bg-indigo-50/30 shadow-xs ring-1 ring-indigo-500/20'
                                          : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50/70 bg-white'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-3">
                                        <div className="space-y-0.5">
                                          <div className="flex items-center space-x-2">
                                            <h4 className="font-bold text-sm text-slate-900">
                                              {module.title}
                                            </h4>
                                            {isCurrentlyActive && (
                                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white uppercase tracking-wider">
                                                Active
                                              </span>
                                            )}
                                          </div>
                                          <p className="text-xs text-slate-500 line-clamp-1">
                                            {module.description}
                                          </p>
                                        </div>

                                        <div className="flex items-center space-x-2 shrink-0">
                                          <span className="text-xs text-slate-400 font-medium">
                                            {module.duration}m
                                          </span>
                                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors ${
                                            isCurrentlyActive
                                              ? 'bg-indigo-600 text-white'
                                              : 'bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600'
                                          }`}>
                                            View
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* ── Right Column: AI Fast-Tracked Skills ── */}
                    <div className="lg:col-span-1 space-y-6">
                      {timelineData && (() => {
                        const skippedList = timelineData.path.filter(m => m.shouldSkip);
                        if (skippedList.length === 0) return null;

                        return (
                          <div className="bg-gradient-to-br from-indigo-50/70 via-violet-50/50 to-white rounded-3xl border border-indigo-100/90 p-6 shadow-sm sticky top-24 space-y-4">
                            <div className="flex items-center space-x-2.5 text-indigo-900">
                              <div className="h-8 w-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                                <Award className="h-4 w-4" />
                              </div>
                              <div>
                                <h3 className="text-sm font-extrabold uppercase tracking-wider">
                                  Fast-Tracked Skills
                                </h3>
                                <p className="text-[11px] text-indigo-700 font-medium">
                                  {skippedList.length} topics bypassed via AI test
                                </p>
                              </div>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed">
                              Your diagnostic test scores proved mastery in these topics, allowing you to skip them and save ~{skippedList.reduce((acc, m) => acc + (m.duration || 0), 0)} mins.
                            </p>

                            <div className="space-y-3 pt-2">
                              {skippedList.map((module) => {
                                const isCurrentlyActive = activeModule?.moduleId === module.moduleId;

                                return (
                                  <div
                                    key={module.moduleId}
                                    className={`bg-white rounded-2xl border p-3.5 shadow-xs transition-all ${
                                      isCurrentlyActive
                                        ? 'border-indigo-500 ring-1 ring-indigo-500'
                                        : 'border-indigo-100/60'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center space-x-2 min-w-0">
                                        <div className="h-5 w-5 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200">
                                          <Check className="h-3 w-3 stroke-[3]" />
                                        </div>
                                        <h4 className="font-bold text-xs text-slate-800 truncate">
                                          {module.title}
                                        </h4>
                                      </div>
                                      <button
                                        onClick={() => setActiveModule(module)}
                                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 transition-colors shrink-0 cursor-pointer"
                                      >
                                        Review
                                      </button>
                                    </div>
                                    {module.reason && (
                                      <p className="text-[10px] text-indigo-600/90 font-medium mt-2 bg-indigo-50/60 p-2 rounded-xl border border-indigo-100/40">
                                        💡 {module.reason}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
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
