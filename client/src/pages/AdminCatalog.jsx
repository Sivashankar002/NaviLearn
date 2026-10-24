import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import {
  Settings,
  Plus,
  Trash2,
  UserPlus,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Users,
  Award,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';

const AdminCatalog = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');

  // ── Query: Fetch all courses ───────────────────────────────────────────
  const {
    data: courses = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['adminCourses'],
    queryFn: () => apiFetch('/api/courses'),
  });

  // ── Mutation: Create a new course ──────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (newCourse) =>
      apiFetch('/api/courses', {
        method: 'POST',
        body: JSON.stringify(newCourse),
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['adminCourses'] });
      setNewTitle('');
      setNewDescription('');
      toast.success('Course created successfully!', {
        description: `"${data.title}" has been initialized in your curriculum.`,
      });
    },
    onError: (err) => {
      toast.error('Failed to create course', { description: err.message });
    },
  });

  // ── Mutation: Delete a course ──────────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: (courseId) =>
      apiFetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
      }),
    onMutate: async (courseId) => {
      await queryClient.cancelQueries({ queryKey: ['adminCourses'] });
      const previousCourses = queryClient.getQueryData(['adminCourses']);
      queryClient.setQueryData(['adminCourses'], (old) =>
        old?.filter(c => c._id !== courseId) || []
      );
      return { previousCourses };
    },
    onSuccess: () => {
      toast.success('Course deleted successfully');
    },
    onError: (err, courseId, context) => {
      queryClient.setQueryData(['adminCourses'], context.previousCourses);
      toast.error('Failed to delete course', { description: err.message });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCourses'] });
    },
  });

  // ── Mutation: Invite a new Admin via Email ─────────────────────────────
  const createAdminMutation = useMutation({
    mutationFn: (adminData) =>
      apiFetch('/api/auth/invite-admin', {
        method: 'POST',
        body: JSON.stringify(adminData),
      }),
    onSuccess: () => {
      toast.success(`Invitation email sent to ${adminEmail}!`, {
        description: 'The instructor can set their password and join your portal.',
      });
      setAdminName('');
      setAdminEmail('');
    },
    onError: (err) => {
      toast.error('Invitation failed', { description: err.message || 'Could not send invitation email' });
    },
  });

  const handleCreateCourse = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createMutation.mutate({ title: newTitle.trim(), description: newDescription.trim() });
  };

  const handleCreateAdmin = (e) => {
    e.preventDefault();
    if (!adminName.trim() || !adminEmail.trim()) return;
    createAdminMutation.mutate({ name: adminName.trim(), email: adminEmail.trim() });
  };

  const handleDeleteCourse = (courseId, title, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to permanently delete "${title}" and all associated learner progress?`)) {
      deleteMutation.mutate(courseId);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="h-28 bg-slate-200 animate-shimmer rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-24 bg-slate-200 animate-shimmer rounded-2xl" />
            <div className="h-24 bg-slate-200 animate-shimmer rounded-2xl" />
          </div>
          <div className="h-72 bg-slate-200 animate-shimmer rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* ── Admin Command Header ── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/20 flex items-center justify-center text-indigo-300">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/20">
                Administrator Console
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                Curriculum & Team Management
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Logged in as <span className="font-semibold text-white">{user?.name}</span> ({user?.email})
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="bg-white/10 px-4 py-2.5 rounded-2xl border border-white/10 backdrop-blur-md">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Active Curriculums
              </span>
              <span className="text-xl font-extrabold text-white">
                {courses.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl text-sm text-red-700 font-medium">
          {error.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Left Column: Course Curriculum List ── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-slate-900">
              Manage Course Curriculum
            </h2>
            <span className="text-xs text-slate-500">
              Click any course to manage modules, quizzes & analytics
            </span>
          </div>

          {courses.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-slate-200/80 p-8 space-y-2">
              <BookOpen className="h-10 w-10 text-slate-300 mx-auto" />
              <h4 className="font-bold text-slate-800">No courses created yet</h4>
              <p className="text-xs text-slate-500">Use the form on the right to publish your first course.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {courses.map((course) => (
                <div
                  key={course._id}
                  onClick={() => navigate(`/admin/courses/${course._id}`)}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all duration-200 flex justify-between items-center cursor-pointer group"
                >
                  <div className="space-y-1 pr-4">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {course.title}
                      </h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {course.modules?.length || 0} Modules
                      </span>
                    </div>
                    <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">
                      {course.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <button
                      onClick={(e) => handleDeleteCourse(course._id, course.title, e)}
                      title="Delete Course"
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-indigo-600 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Right Column: Actions & Forms ── */}
        <div className="lg:col-span-1 space-y-6">
          {/* Create New Course Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Plus className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                Create New Course
              </h3>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Mastering System Design"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-xs sm:text-sm transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Course Summary
                </label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Outline topics covered and target audience..."
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-xs sm:text-sm resize-none transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={createMutation.isPending}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm p-3 rounded-xl transition-all shadow-sm shadow-indigo-600/20 disabled:opacity-50 cursor-pointer"
              >
                {createMutation.isPending ? 'Creating...' : 'Create Course'}
              </button>
            </form>
          </div>

          {/* Invite Administrator Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <UserPlus className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Invite Co-Instructor
                </h3>
                <p className="text-[11px] text-slate-400">
                  Sends an activation email to join
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="Prof. Alex Mercer"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:border-violet-600 focus:ring-2 focus:ring-violet-500/20 outline-none text-xs sm:text-sm transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="instructor@university.edu"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:border-violet-600 focus:ring-2 focus:ring-violet-500/20 outline-none text-xs sm:text-sm transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={createAdminMutation.isPending}
                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs sm:text-sm p-3 rounded-xl transition-all shadow-sm shadow-violet-600/20 disabled:opacity-50 cursor-pointer"
              >
                {createAdminMutation.isPending ? 'Sending...' : 'Send Invitation Email'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCatalog;
