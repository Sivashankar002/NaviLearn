import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../utils/api';
import { BookOpen, CheckCircle, Play, ArrowRight, Clock, Layers } from 'lucide-react';
import { CourseCardSkeleton } from '../components/Skeleton';
import { toast } from 'sonner';

const formatDuration = (totalMinutes) => {
  if (!totalMinutes || totalMinutes <= 0) return '0m';
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
};

const EnrollCourses = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // ── Query: Fetch all courses with learner enrollment status ────────────
  const {
    data: courses = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['learnerCourses'],
    queryFn: () => apiFetch('/api/learner/courses'),
  });

  // ── Mutation: Enroll in a course ───────────────────────────────────────
  const enrollMutation = useMutation({
    mutationFn: (courseId) =>
      apiFetch(`/api/learner/courses/${courseId}/enroll`, {
        method: 'POST',
      }),
    onSuccess: (data, courseId) => {
      queryClient.invalidateQueries({ queryKey: ['learnerCourses'] });
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      toast.success('Enrolled successfully! Launching onboarding assessment...');
      navigate(`/courses/${courseId}/assessment`);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to enroll in course');
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="h-8 w-64 bg-slate-200 animate-shimmer rounded-xl mx-auto" />
          <div className="h-4 w-96 bg-slate-200 animate-shimmer rounded-lg mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <CourseCardSkeleton />
          <CourseCardSkeleton />
          <CourseCardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* ── Page Header ── */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wider">
          <span>Adaptive Curriculums</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Explore Course Catalog
        </h1>
        <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
          Select a course below. Each course begins with an onboarding assessment to personalize your curriculum.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl text-sm text-red-700 font-medium max-w-2xl mx-auto">
          {error.message}
        </div>
      )}

      {courses.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 shadow-sm max-w-lg mx-auto p-8">
          <BookOpen className="mx-auto h-12 w-12 text-slate-300 mb-3" />
          <h3 className="text-base font-bold text-slate-900">No courses available</h3>
          <p className="text-xs text-slate-500 mt-1">Check back later for new study resources.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course) => {
            const isEnrolling = enrollMutation.isPending && enrollMutation.variables === course._id;
            const moduleCount = course.moduleCount ?? course.modules?.length ?? 0;
            const totalDurationMinutes = course.totalDurationMinutes ?? (
              Array.isArray(course.modules)
                ? course.modules.reduce((sum, mod) => sum + (mod.duration || 0), 0)
                : 0
            );

            return (
              <div
                key={course._id}
                className="group bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col justify-between overflow-hidden relative"
              >
                {/* Decorative subtle top banner */}
                <div className="h-2 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-600" />

                <div className="p-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                      Adaptive Course
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      course.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : course.status === 'Onboarding'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}>
                      {course.status}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
                    {course.title}
                  </h3>

                  <p className="text-slate-500 text-xs sm:text-sm line-clamp-3 leading-relaxed">
                    {course.description}
                  </p>

                  <div className="flex items-center space-x-4 pt-2 text-xs text-slate-500 border-t border-slate-100">
                    <div className="flex items-center space-x-1.5">
                      <Layers className="h-4 w-4 text-indigo-500" />
                      <span>{moduleCount} {moduleCount === 1 ? 'Module' : 'Modules'}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span>{formatDuration(totalDurationMinutes)}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Footer */}
                <div className="p-5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">
                    {course.status === 'Not Enrolled' ? 'Free Enrollment' : 'Enrolled'}
                  </span>

                  {course.status === 'Not Enrolled' && (
                    <button
                      onClick={() => enrollMutation.mutate(course._id)}
                      disabled={enrollMutation.isPending}
                      className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-indigo-600/20 hover:shadow-md cursor-pointer disabled:opacity-50"
                    >
                      {isEnrolling ? (
                        <span>Enrolling...</span>
                      ) : (
                        <>
                          <span>Enroll Now</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  )}

                  {course.status === 'Onboarding' && (
                    <button
                      onClick={() => navigate(`/courses/${course._id}/assessment`)}
                      className="inline-flex items-center space-x-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-amber-500/20 cursor-pointer"
                    >
                      <span>Take Onboarding Assessment</span>
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </button>
                  )}

                  {(course.status === 'Active' || course.status === 'Completed') && (
                    <button
                      onClick={() => navigate('/dashboard', { state: { courseId: course._id } })}
                      className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-emerald-600/20 cursor-pointer"
                    >
                      <span>Go to Course</span>
                      <CheckCircle className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EnrollCourses;
