import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Clock,
  Users,
  CheckCircle2,
  AlertTriangle,
  Mail,
  GitBranch,
  Activity,
} from 'lucide-react';

const SCENARIOS = {
  experienced: {
    label: 'Has Prior Knowledge (78% Quiz)',
    summary: '3 of 6 modules skipped after onboarding assessment',
    standardHours: '12 hrs',
    adaptedHours: '6 hrs',
    modules: [
      { id: 1, title: 'Core Foundations & Terminology', skill: 'Fundamentals', score: 94, skipped: true },
      { id: 2, title: 'Essential Patterns & Setup', skill: 'Core Patterns', score: 88, skipped: true },
      { id: 3, title: 'Standard Problem-Solving Methods', skill: 'Applied Methods', score: 82, skipped: true },
      { id: 4, title: 'Edge Cases & Complex Scenarios', skill: 'Edge Analysis', score: 45, skipped: false },
      { id: 5, title: 'System Design & Integration', skill: 'Architecture', score: 35, skipped: false },
      { id: 6, title: 'Capstone Mastery Project', skill: 'Synthesis', score: 25, skipped: false },
    ],
  },
  beginner: {
    label: 'Starting From Scratch (30% Quiz)',
    summary: 'Full 6-module sequence kept to build foundations',
    standardHours: '12 hrs',
    adaptedHours: '12 hrs',
    modules: [
      { id: 1, title: 'Core Foundations & Terminology', skill: 'Fundamentals', score: 38, skipped: false },
      { id: 2, title: 'Essential Patterns & Setup', skill: 'Core Patterns', score: 32, skipped: false },
      { id: 3, title: 'Standard Problem-Solving Methods', skill: 'Applied Methods', score: 28, skipped: false },
      { id: 4, title: 'Edge Cases & Complex Scenarios', skill: 'Edge Analysis', score: 24, skipped: false },
      { id: 5, title: 'System Design & Integration', skill: 'Architecture', score: 18, skipped: false },
      { id: 6, title: 'Capstone Mastery Project', skill: 'Synthesis', score: 12, skipped: false },
    ],
  },
};

const LandingPage = () => {
  const { user } = useAuth();
  const [activeScenario, setActiveScenario] = useState('experienced');
  const [previewTab, setPreviewTab] = useState('learner');

  const scenario = SCENARIOS[activeScenario];
  const requiredCount = scenario.modules.filter((m) => !m.skipped).length;
  const skippedCount = scenario.modules.filter((m) => m.skipped).length;

  return (
    <div className="bg-white text-slate-900 selection:bg-indigo-500 selection:text-white">
      {/* Quick portal banner when already signed in */}
      {user && (
        <div className="bg-indigo-600 text-white px-4 py-2.5 text-center text-sm font-medium flex items-center justify-center gap-2">
          <span>
            Signed in as <strong>{user.name}</strong> ({user.role}).
          </span>
          <Link
            to={user.role === 'Admin' ? '/admin' : '/dashboard'}
            className="underline font-semibold hover:text-indigo-100 transition-colors inline-flex items-center gap-1"
          >
            <span>Open your {user.role === 'Admin' ? 'Admin Portal' : 'Dashboard'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* ── HERO SECTION ── */}
      <section className="relative pt-14 pb-20 md:pt-20 md:pb-24 bg-gradient-to-b from-indigo-50/50 via-white to-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h1 className="text-5xl sm:text-6xl lg:text-[68px] font-extrabold tracking-tight text-slate-950 leading-[1.08]">
            Learn What You Don’t Know. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
              Skip What You’ve Mastered.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-3xl mx-auto">
            Standard online courses force every student through the exact same syllabus from lesson one.
            NaviLearn checks your baseline knowledge first, removes topics you already know, and keeps your study time focused on what matters.
          </p>

          <p className="text-base font-bold text-slate-900 tracking-wide">
            Assess. Adapt. Master.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={user ? (user.role === 'Admin' ? '/admin' : '/dashboard') : '/register'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold text-base px-8 py-4 rounded-xl shadow-md shadow-indigo-600/20 hover:shadow-lg transition-all duration-200"
            >
              <span>{user ? (user.role === 'Admin' ? 'Go to Admin Portal' : 'Go to Dashboard') : 'Get Started Free'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#path-demo"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-base px-8 py-4 rounded-xl border border-slate-300 shadow-xs transition-all duration-200"
            >
              <span>See how adaptive path works</span>
            </a>
          </div>

          {/* Spacious Key Value Metrics */}
          <div className="pt-10 grid grid-cols-2 sm:grid-cols-4 gap-5 max-w-4xl mx-auto">
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600">Up to 50%</div>
              <div className="text-sm text-slate-600 font-medium mt-1">Less Study Time</div>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600">&lt; 5 Min</div>
              <div className="text-sm text-slate-600 font-medium mt-1">To Personalize Any Course</div>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600">100%</div>
              <div className="text-sm text-slate-600 font-medium mt-1">Skipped Topics Accessible</div>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600">Real-Time</div>
              <div className="text-sm text-slate-600 font-medium mt-1">Student Drop-Off Alerts</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SIDE-BY-SIDE PATH COMPARISON DEMO ── */}
      <section id="path-demo" className="py-20 bg-slate-50/70 border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight">
              Same Course. Different Starting Point.
            </h2>
            <div className="w-16 h-1 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 mx-auto" />
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Instead of forcing an experienced student through beginner lessons, NaviLearn adapts the module sequence to match your onboarding assessment scores while preserving required prerequisites.
            </p>

            {/* Scenario Switcher */}
            <div className="pt-3 flex justify-center">
              <div className="bg-slate-200/70 p-1.5 rounded-xl inline-flex flex-wrap justify-center gap-1">
                <button
                  onClick={() => setActiveScenario('experienced')}
                  className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${activeScenario === 'experienced'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-700 hover:text-slate-950'
                    }`}
                >
                  {SCENARIOS.experienced.label}
                </button>
                <button
                  onClick={() => setActiveScenario('beginner')}
                  className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${activeScenario === 'beginner'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-700 hover:text-slate-950'
                    }`}
                >
                  {SCENARIOS.beginner.label}
                </button>
              </div>
            </div>
          </div>

          {/* Compact 2-Column Before vs After Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left: Standard Linear Course */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
                  <div>
                    <span className="text-sm font-semibold text-slate-500">Traditional LMS</span>
                    <h3 className="text-xl font-bold text-slate-900 mt-0.5">Fixed Linear Syllabus</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-slate-700">6 / 6</span>
                    <p className="text-sm text-slate-500">{scenario.standardHours} required</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {scenario.modules.map((mod) => (
                    <div
                      key={`std-${mod.id}`}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/70"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="h-7 w-7 rounded-full bg-slate-200 text-slate-700 text-sm font-bold flex items-center justify-center shrink-0">
                          {mod.id}
                        </span>
                        <span className="text-base font-medium text-slate-800 truncate">{mod.title}</span>
                      </div>
                      <span className="text-sm font-medium text-slate-500 shrink-0 ml-3">Mandatory</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-6 pt-4 border-t border-slate-100 text-sm text-slate-500">
                Every learner watches all 6 modules regardless of what they already know.
              </p>
            </div>

            {/* Right: Adapted NaviLearn Track */}
            <div className="bg-white rounded-2xl border-2 border-indigo-200 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
                  <div>
                    <span className="text-sm font-semibold text-indigo-600">NaviLearn Adaptive Path</span>
                    <h3 className="text-xl font-bold text-slate-900 mt-0.5">Tailored To Your Skill Gaps</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-indigo-600">{requiredCount} / 6</span>
                    <p className="text-sm font-semibold text-emerald-600">{scenario.adaptedHours} required</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {scenario.modules.map((mod) => (
                    <div
                      key={`adp-${mod.id}`}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl border ${mod.skipped
                          ? 'bg-emerald-50/50 border-emerald-200/70 text-slate-500'
                          : 'bg-indigo-50/40 border-indigo-200 text-slate-900'
                        }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`h-7 w-7 rounded-full text-sm font-bold flex items-center justify-center shrink-0 ${mod.skipped
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-indigo-600 text-white'
                            }`}
                        >
                          {mod.skipped ? <Check className="h-4 w-4" /> : mod.id}
                        </span>
                        <div className="min-w-0">
                          <div className={`text-base font-medium truncate ${mod.skipped ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                            {mod.title}
                          </div>
                          <div className="text-sm text-slate-500">
                            {mod.skill} quiz score: {mod.score}%
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-sm font-semibold shrink-0 ml-3 px-3 py-1 rounded-full ${mod.skipped
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-indigo-100 text-indigo-800'
                          }`}
                      >
                        {mod.skipped ? 'Skipped' : 'Study Next'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-medium text-slate-700">
                <span>{scenario.summary}</span>
                {skippedCount > 0 && (
                  <span className="text-emerald-700 font-bold shrink-0 ml-2">50% Time Saved</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FRAMED PRODUCT SHOWCASE (Learner Workspace & Instructor Insights) ── */}
      <section
        id="workspace"
        className="py-20 bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/40 border-b border-slate-200/70"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-10">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight">
              See What Inside NaviLearn Looks Like
            </h2>
            <div className="w-16 h-1 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 mx-auto" />
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              One focused classroom for learners, and a live cohort view for instructors to spot drop-off bottlenecks early.
            </p>

            {/* View Switcher */}
            <div className="pt-2 flex justify-center">
              <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs inline-flex gap-1">
                <button
                  onClick={() => setPreviewTab('learner')}
                  className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${previewTab === 'learner'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-50'
                    }`}
                >
                  Student View
                </button>
                <button
                  onClick={() => setPreviewTab('instructor')}
                  className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${previewTab === 'instructor'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-50'
                    }`}
                >
                  Instructor Analytics
                </button>
              </div>
            </div>
          </div>

          {/* Framed App Preview Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden">
            {/* Mock Window Bar */}
            <div className="px-6 py-3.5 bg-slate-900 text-slate-300 flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                <span className="ml-3 font-medium text-slate-200">
                  {previewTab === 'learner' ? 'Learner Dashboard — Active Course' : 'Admin Portal — Live Cohort Analytics'}
                </span>
              </div>
              <span className="hidden sm:inline text-slate-400">
                {previewTab === 'learner' ? '3 of 6 modules active' : '24 enrolled learners'}
              </span>
            </div>

            {previewTab === 'learner' ? (
              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6 bg-slate-50/50">
                {/* Adaptive Roadmap + Personalized AI Coach Email */}
                <div className="lg:col-span-2 space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-sm font-semibold text-indigo-600">Skill-Tag Calibration Complete</span>
                        <h4 className="text-xl font-bold text-slate-900">Your Adaptive Study Path</h4>
                      </div>
                      <span className="px-3 py-1 rounded-full text-sm font-bold bg-emerald-100 text-emerald-800">
                        3 Modules Fast-Tracked
                      </span>
                    </div>

                    <div className="space-y-3 text-sm sm:text-base">
                      <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-slate-600 line-through">1–3. Foundations, Patterns &amp; Standard Methods</span>
                          <p className="text-sm text-emerald-700 mt-0.5">
                            Bypassed: 82–94% mastery verified on onboarding assessment
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-sm font-semibold text-slate-700 shrink-0 self-start sm:self-auto">
                          Study Anyway
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-indigo-950">4. Edge Cases &amp; Complex Scenarios</span>
                          <p className="text-sm text-indigo-700 mt-0.5">
                            Recommended start: 45% onboarding score in Edge Analysis
                          </p>
                        </div>
                        <Clock className="h-5 w-5 text-indigo-600 shrink-0 ml-3" />
                      </div>
                    </div>
                  </div>

                  {/* Personalized AI Coach Email Preview */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                        <Mail className="h-5 w-5 text-indigo-600" />
                        <span>Weekly AI Coach Briefing</span>
                      </div>
                      <span className="text-sm font-medium text-emerald-700 bg-emerald-50 px-3 py-0.5 rounded-full border border-emerald-200">
                        Sent Automatically
                      </span>
                    </div>
                    <div className="text-sm sm:text-base text-slate-600 bg-slate-50 rounded-xl p-4 border border-slate-200/70 leading-relaxed space-y-2">
                      <p className="font-semibold text-slate-900">Subject: Weekly Progress Update — Fast Track Momentum</p>
                      <p>
                        “Great pace this week! You completed <strong>Edge Cases &amp; Scenarios</strong> ahead of schedule. Up next: <strong>System Design &amp; Integration</strong>—the final gap from your onboarding check before your capstone.”
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Column: Progress & Fast-Track Control */}
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h4 className="text-base font-bold text-slate-900">Remaining Track</h4>
                      <span className="text-sm font-bold text-indigo-600">33% Complete</span>
                    </div>
                    <div className="space-y-2.5 text-sm">
                      <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between font-semibold text-indigo-950">
                        <span>4. Edge Cases</span>
                        <span className="text-indigo-700">Active</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-slate-700">
                        <span>5. System Integration</span>
                        <span className="text-slate-400">45m</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-slate-700">
                        <span>6. Capstone Project</span>
                        <span className="text-slate-400">60m</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-slate-600">
                      Never Permanently Locked
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Every skipped module keeps its written reasoning and remains clickable anytime if you want a quick refresher.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div id="instructors" className="p-6 sm:p-8 space-y-6 bg-slate-50/50">
                {/* Summary Stats Row (matching real Admin Analytics) */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                      <Users className="h-4 w-4 text-indigo-600" />
                      <span>Completion Rate</span>
                    </div>
                    <div className="text-3xl font-extrabold text-indigo-600 mt-1">74%</div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                      <GitBranch className="h-4 w-4 text-purple-600" />
                      <span>Path Personalization</span>
                    </div>
                    <div className="text-3xl font-extrabold text-purple-600 mt-1">38.7%</div>
                    <div className="text-xs font-semibold text-emerald-600 mt-0.5">Healthy Variance</div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Email Delivery</span>
                    </div>
                    <div className="text-3xl font-extrabold text-emerald-600 mt-1">98.4%</div>
                  </div>
                  <div className="bg-rose-50/70 p-5 rounded-2xl border border-rose-200">
                    <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
                      <AlertTriangle className="h-4 w-4 text-rose-600" />
                      <span>Top Struggling Area</span>
                    </div>
                    <div className="text-base font-bold text-rose-950 mt-1.5">Recursion &amp; Trees</div>
                    <div className="text-xs text-rose-700 mt-0.5">Highest active stall point</div>
                  </div>
                </div>

                {/* Module Drop-off Heatmap + Health Distribution */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">Module Drop-off Heatmap</h4>
                      <p className="text-sm text-slate-500">Percentage of active learners whose first uncompleted lesson is here</p>
                    </div>
                    <div className="space-y-3 text-sm">
                      {[
                        { name: '1. Foundations & Arrays', pct: 0, color: 'bg-slate-200', text: 'text-slate-500' },
                        { name: '2. Stacks & Queues', pct: 8, color: 'bg-emerald-500', text: 'text-emerald-700' },
                        { name: '3. Recursion', pct: 24, color: 'bg-amber-400', text: 'text-amber-700' },
                        { name: '4. Trees & Heaps', pct: 36, color: 'bg-orange-500', text: 'text-orange-700' },
                        { name: '5. Dynamic Programming', pct: 52, color: 'bg-rose-500', text: 'text-rose-700' },
                      ].map((row) => (
                        <div key={row.name} className="grid grid-cols-12 items-center gap-3">
                          <span className="col-span-5 font-medium text-slate-700 truncate">{row.name}</span>
                          <div className="col-span-5 h-3.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${row.color}`}
                              style={{ width: `${Math.max(row.pct, 4)}%` }}
                            />
                          </div>
                          <span className={`col-span-2 text-right font-bold ${row.text}`}>{row.pct}%</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-100 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />0–10%</span>
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />10–30%</span>
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-xs bg-orange-500" />30–50%</span>
                      <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />50%+</span>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-base font-bold text-slate-900">Learner Health Distribution</span>
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Healthy: 16</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">At-Risk: 5</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">Inactive: 3</span>
                        </div>
                      </div>
                      <div className="divide-y divide-slate-100 text-sm sm:text-base">
                        <div className="px-5 py-3.5 flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-slate-900">Ananya R.</span>
                            <span className="text-slate-500 block text-sm">4 / 4 required lessons finished</span>
                          </div>
                          <span className="px-3 py-1 rounded-full text-sm font-semibold bg-emerald-100 text-emerald-800">Healthy</span>
                        </div>
                        <div className="px-5 py-3.5 flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-slate-900">Karthik M.</span>
                            <span className="text-slate-500 block text-sm">Inactive 4 days · Stuck at Trees</span>
                          </div>
                          <span className="px-3 py-1 rounded-full text-sm font-semibold bg-amber-100 text-amber-800">At-Risk</span>
                        </div>
                        <div className="px-5 py-3.5 flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-slate-900">Divya S.</span>
                            <span className="text-slate-500 block text-sm">Inactive 9 days · Needs check-in</span>
                          </div>
                          <span className="px-3 py-1 rounded-full text-sm font-semibold bg-rose-100 text-rose-800">Inactive</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── CORE CAPABILITIES (4 DIFFERENTIATED PILLARS) ── */}
      <section id="features" className="py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight">
              What Makes NaviLearn Different
            </h2>
            <div className="w-16 h-1 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 mx-auto" />
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Built around adaptive curriculum logic and real-time cohort analytics—not just another static video library.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-50/70 p-8 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <GitBranch className="h-6 w-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-950">
                  Skill-Tag Curriculum Pruning
                </h3>
                <p className="text-base text-slate-600 leading-relaxed">
                  Instead of a single pass/fail grade, NaviLearn maps each quiz question to a granular skill tag. Mastered topics are skipped with a clear explanation while prerequisite sequences stay intact.
                </p>
              </div>
              <ul className="mt-6 pt-6 border-t border-slate-200/70 space-y-2.5 text-sm sm:text-base text-slate-700 font-medium">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Measures path variance across learners so paths stay truly individualized</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Full learner control via one-click &ldquo;Study Anyway&rdquo; on skipped lessons</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-50/70 p-8 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-950">
                  Module Drop-Off Heatmaps
                </h3>
                <p className="text-base text-slate-600 leading-relaxed">
                  Other platforms only show total completion percentages. NaviLearn identifies the exact first uncompleted lesson per learner and visualizes bottleneck modules in a color-coded heatmap.
                </p>
              </div>
              <ul className="mt-6 pt-6 border-t border-slate-200/70 space-y-2.5 text-sm sm:text-base text-slate-700 font-medium">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Highlights the exact &ldquo;Top Struggling Area&rdquo; across the cohort</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Shows instructors which lessons need clearer explanations</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-50/70 p-8 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Activity className="h-6 w-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-950">
                  3-Signal Student Health Scoring
                </h3>
                <p className="text-base text-slate-600 leading-relaxed">
                  Combines active progress, daily inactivity decay, and onboarding assessment scores to classify every student as Healthy, At-Risk, or Inactive—updating live on instructor dashboards without manual refreshes.
                </p>
              </div>
              <ul className="mt-6 pt-6 border-t border-slate-200/70 space-y-2.5 text-sm sm:text-base text-slate-700 font-medium">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Recency score decays automatically per inactive day</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Real-time cohort distribution across Healthy, At-Risk, and Inactive</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-50/70 p-8 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
                  <Mail className="h-6 w-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-950">
                  Personalized AI Coach Emails
                </h3>
                <p className="text-base text-slate-600 leading-relaxed">
                  Every learner receives a tailored welcome roadmap summarizing their skill strengths and gaps, followed by automated weekly briefings tracking finished and upcoming lessons.
                </p>
              </div>
              <ul className="mt-6 pt-6 border-t border-slate-200/70 space-y-2.5 text-sm sm:text-base text-slate-700 font-medium">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>References each learner&apos;s exact completed and pending topics</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Tracks email delivery rate so outreach never silently fails</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3-STEP WORKFLOW ── */}
      <section id="how-it-works" className="py-20 bg-slate-50/70 border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight">
              From Sign-Up to Mastery in 3 Steps
            </h2>
            <div className="w-16 h-1 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 mx-auto" />
            <p className="text-base sm:text-lg text-slate-600">
              How every enrolled course adapts around your background.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="text-3xl font-black text-indigo-600 font-mono">01</div>
              <h3 className="text-xl font-bold text-slate-950">Take a Quick Skill Check</h3>
              <p className="text-base text-slate-600 leading-relaxed">
                Complete a short onboarding assessment when enrolling in a course so NaviLearn can map which concepts you already understand.
              </p>
            </div>

            <div className="p-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="text-3xl font-black text-indigo-600 font-mono">02</div>
              <h3 className="text-xl font-bold text-slate-950">Get Your Tailored Track</h3>
              <p className="text-base text-slate-600 leading-relaxed">
                Confirmed skills are fast-tracked with clear explanations, leaving a clean roadmap focused strictly on your growth areas.
              </p>
            </div>

            <div className="p-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="text-3xl font-black text-indigo-600 font-mono">03</div>
              <h3 className="text-xl font-bold text-slate-950">Keep Momentum Every Week</h3>
              <p className="text-base text-slate-600 leading-relaxed">
                Learn in a focused video workspace with saved notes and personalized weekly email summaries to help you finish strong.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA SECTION ── */}
      <section className="py-24 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Stop rewatching basics you already know.
          </h2>

          <p className="text-slate-300 text-lg max-w-2xl mx-auto leading-relaxed">
            Create an account in seconds, check your baseline skills, and jump straight into the lessons that move you forward.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={user ? (user.role === 'Admin' ? '/admin' : '/dashboard') : '/register'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 text-white font-semibold text-base px-8 py-4 rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-200"
            >
              <span>{user ? (user.role === 'Admin' ? 'Open Admin Portal' : 'Open Dashboard') : 'Create Free Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-semibold text-base px-8 py-4 rounded-xl border border-slate-700 transition-all duration-200"
              >
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-10 text-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-extrabold text-base text-white tracking-tight">NaviLearn</span>
            <span className="text-slate-500">© 2026 NaviLearn</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-400">
            <a href="#path-demo" className="hover:text-white transition-colors">Adaptive Paths</a>
            <a href="#workspace" className="hover:text-white transition-colors">Inside NaviLearn</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-white transition-colors">Get Started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
