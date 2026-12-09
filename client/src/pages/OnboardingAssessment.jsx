import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../utils/api';
import { Sparkles, CheckCircle, ArrowRight, ArrowLeft, BrainCircuit, Check, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

const OnboardingAssessment = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  // ── Query: Fetch assessment questions for this course ──────────────────
  const {
    data: assessmentData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['assessment', courseId],
    queryFn: () => apiFetch(`/api/learner/courses/${courseId}/assessment`),
  });

  const courseTitle = assessmentData?.title || 'Course';
  const questions = assessmentData?.questions || [];

  // ── Mutation: Submit assessment answers ────────────────────────────────
  const submitMutation = useMutation({
    mutationFn: (formattedAnswers) =>
      apiFetch(`/api/learner/courses/${courseId}/submit-assessment`, {
        method: 'POST',
        body: JSON.stringify({ answers: formattedAnswers }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['learnerCourses'] });
      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch (e) {}
      toast.success('🎉 AI Path Generated!', {
        description: 'Your onboarding assessment results were analyzed. Your custom curriculum is ready.',
      });
      navigate('/dashboard');
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to submit assessment');
    },
  });

  const handleSelectOption = (questionId, option) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    if (Object.keys(selectedAnswers).length < questions.length) {
      toast.error('Please answer all questions before submitting.');
      return;
    }

    const formattedAnswers = Object.keys(selectedAnswers).map(qId => ({
      questionId: qId,
      selectedAnswer: selectedAnswers[qId],
    }));

    submitMutation.mutate(formattedAnswers);
  };

  if (isLoading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center space-y-4">
        <div className="animate-spin h-10 w-10 border-3 border-indigo-600 border-t-transparent rounded-full" />
        <p className="text-slate-500 font-medium text-sm">Preparing onboarding assessment questions...</p>
      </div>
    );
  }

  // ── AI Calibration in progress ─────────────────────────────────────────
  if (submitMutation.isPending) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-6">
        <div className="relative flex items-center justify-center">
          <div className="animate-ping absolute inline-flex h-20 w-20 rounded-full bg-indigo-400 opacity-20" />
          <div className="h-16 w-16 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Sparkles className="h-8 w-8 text-white animate-pulse" />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-slate-900">
            Analyzing your onboarding assessment score...
          </h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            Determining your topic mastery, filtering out already-known modules, and building your personalized learning roadmap.
          </p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const progressPercent = questions.length > 0
    ? Math.round(((currentQuestionIndex + 1) / questions.length) * 100)
    : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* ── Assessment Header ── */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 text-indigo-600 font-bold text-xs uppercase tracking-wider">
          <BrainCircuit className="h-4 w-4" />
          <span>Onboarding Assessment</span>
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {courseTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Answer honestly without looking up solutions. High scores bypass modules you already know, saving you study time.
          </p>
        </div>

        {/* Stepper Progress Bar */}
        <div className="space-y-2 pt-2">
          <div className="flex justify-between text-xs font-semibold text-slate-400">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span>{answeredCount} of {questions.length} Answered ({progressPercent}%)</span>
          </div>
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {(error || submitMutation.error) && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-sm text-red-700 font-medium">
          {(error || submitMutation.error).message}
        </div>
      )}

      {/* ── Question Card ── */}
      {currentQuestion && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
              Topic: {currentQuestion.skillTag}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Single Choice
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {currentQuestion.question}
          </h2>

          <div className="space-y-3 pt-2">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswers[currentQuestion._id] === option;
              const optionLetter = String.fromCharCode(65 + idx);

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(currentQuestion._id, option)}
                  className={`w-full text-left p-4 rounded-2xl border font-medium transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950 shadow-xs ring-1 ring-indigo-500/20'
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50/70 text-slate-700 bg-white'
                  }`}
                >
                  <div className="flex items-center space-x-3.5">
                    <span className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {optionLetter}
                    </span>
                    <span className="text-sm font-medium">{option}</span>
                  </div>
                  {isSelected && (
                    <div className="h-5 w-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Navigation Actions ── */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={handlePrev}
          disabled={currentQuestionIndex === 0}
          className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        {currentQuestionIndex < questions.length - 1 ? (
          <button
            onClick={handleNext}
            disabled={!selectedAnswers[currentQuestion?._id]}
            className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm shadow-indigo-600/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Next Question</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={answeredCount < questions.length}
            className="inline-flex items-center space-x-2 px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition-all shadow-md shadow-indigo-600/25 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Generate My AI Path</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default OnboardingAssessment;
