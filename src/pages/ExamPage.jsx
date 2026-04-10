import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock3, RefreshCcw, TimerReset } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import useExam from "@/hooks/useExam";
import useLanguage from "@/hooks/useLanguage";
import { localizeExam } from "@/data/exams";
import PageTransition from "@/components/shared/PageTransition";
import QuestionCard from "@/components/exam/QuestionCard";
import QuestionNavigator from "@/components/exam/QuestionNavigator";
import TimerRing from "@/components/exam/TimerRing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDuration, getDifficultyTranslationKey } from "@/lib/utils";

const TOTAL_SECONDS = 600;

function FeedStateCard({ title, description, backLabel, isRetryVisible = false, onRetry }) {
  return (
    <PageTransition>
      <Card className="rounded-[28px] min-[360px]:rounded-[32px]">
        <CardContent className="p-6 text-center min-[360px]:p-8">
          <h2 className="font-display text-2xl font-semibold min-[360px]:text-3xl">{title}</h2>
          <p className="mt-4 text-muted-foreground">{description}</p>
          <div className="mt-6 flex flex-col justify-center gap-3 min-[420px]:flex-row">
            {isRetryVisible ? (
              <Button className="w-full min-[420px]:w-auto" onClick={onRetry}>
                <RefreshCcw className="h-4 w-4" />
                {backLabel.retry}
              </Button>
            ) : null}
            <Button variant="secondary" className="w-full min-[420px]:w-auto" asChild>
              <Link to="/practice">{backLabel.back}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  );
}

function isSameQuestionSet(left = [], right = []) {
  if (left.length !== right.length) {
    return false;
  }

  return left.every((questionId, index) => questionId === right[index]);
}

function getSaveStatus(lastSavedAt, t) {
  if (!lastSavedAt) {
    return t("exam.autoSaveActive");
  }

  const diffInSeconds = Math.max(0, Math.round((Date.now() - lastSavedAt) / 1000));
  if (diffInSeconds <= 4) {
    return t("exam.savedJustNow");
  }

  if (diffInSeconds < 60) {
    return t("exam.savedSecondsAgo", { value: diffInSeconds });
  }

  return `${t("exam.savedAt")} ${new Date(lastSavedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

export default function ExamPage() {
  const navigate = useNavigate();
  const { category } = useParams();
  const { currentUser } = useAuth();
  const {
    getExamBySlug,
    getQuestionPoolByCategory,
    getStoredExamSessionProgress,
    questionFeedMeta,
    questionFeedStatus,
    questionFeedError,
    refreshQuestionFeed,
    saveExamSessionProgress,
    startExamSession,
    submitExam,
  } = useExam();
  const { t } = useLanguage();
  const exam = useMemo(() => localizeExam(getExamBySlug(category), t), [category, getExamBySlug, t]);
  const questionPool = getQuestionPoolByCategory(category);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [questionTimings, setQuestionTimings] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(TOTAL_SECONDS);
  const [dialogMode, setDialogMode] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeoutResult, setTimeoutResult] = useState(null);
  const [isTimeoutVisible, setIsTimeoutVisible] = useState(false);
  const [isSessionReady, setIsSessionReady] = useState(false);
  const [isSessionHydrated, setIsSessionHydrated] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [sessionStartedAt, setSessionStartedAt] = useState(null);
  const [wasRestored, setWasRestored] = useState(false);
  const answersRef = useRef({});
  const questionTimingsRef = useRef({});
  const currentIndexRef = useRef(0);
  const questionsRef = useRef([]);
  const hasSubmittedRef = useRef(false);
  const timeoutRedirectRef = useRef(null);

  function finalizeExam({ isTimedOut = false, answerMap = answersRef.current, forcedRemaining = remainingSeconds } = {}) {
    if (hasSubmittedRef.current || !exam) {
      return null;
    }

    hasSubmittedRef.current = true;
    setIsSubmitting(true);

    try {
      const result = submitExam({
        category: exam.slug,
        answers: answerMap,
        elapsedSeconds: TOTAL_SECONDS - forcedRemaining,
        questionTimings: questionTimingsRef.current,
        questions,
      });

      if (isTimedOut) {
        setTimeoutResult(result);
        setIsTimeoutVisible(true);
        timeoutRedirectRef.current = window.setTimeout(() => {
          navigateToResults(result, true);
        }, 1600);
        return result;
      }

      navigateToResults(result, false);
      return result;
    } catch (error) {
      hasSubmittedRef.current = false;
      setIsSubmitting(false);
      throw error;
    }
  }

  useEffect(() => {
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers({});
    setQuestionTimings({});
    setRemainingSeconds(TOTAL_SECONDS);
    setDialogMode(null);
    setIsSubmitting(false);
    setTimeoutResult(null);
    setIsTimeoutVisible(false);
    setIsSessionReady(false);
    setIsSessionHydrated(false);
    setLastSavedAt(null);
    setSessionStartedAt(null);
    setWasRestored(false);
    answersRef.current = {};
    questionTimingsRef.current = {};
    currentIndexRef.current = 0;
    questionsRef.current = [];
    hasSubmittedRef.current = false;

    if (timeoutRedirectRef.current) {
      window.clearTimeout(timeoutRedirectRef.current);
      timeoutRedirectRef.current = null;
    }
  }, [category]);

  useEffect(() => {
    return () => {
      if (timeoutRedirectRef.current) {
        window.clearTimeout(timeoutRedirectRef.current);
      }
    };
  }, []);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    questionTimingsRef.current = questionTimings;
  }, [questionTimings]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);

  useEffect(() => {
    if (!exam || questionFeedStatus !== "ready") {
      setQuestions([]);
      setIsSessionReady(false);
      return;
    }

    if (!questionPool.length) {
      setQuestions([]);
      setIsSessionReady(true);
      return;
    }

    if (questions.length) {
      setIsSessionReady(true);
      return;
    }

    const nextQuestions = startExamSession(category);
    setQuestions(nextQuestions);
    setIsSessionReady(true);
  }, [category, exam?.slug, questionFeedStatus, questionPool.length, questions.length, startExamSession]);

  useEffect(() => {
    if (!isSessionReady || !questions.length || isSessionHydrated) {
      return;
    }

    const storedSession = getStoredExamSessionProgress(category);
    const questionIds = questions.map((question) => question.id);
    const savedAt = storedSession?.savedAt ?? null;
    const offlineSeconds = savedAt ? Math.max(0, Math.floor((Date.now() - savedAt) / 1000)) : 0;

    if (storedSession && isSameQuestionSet(storedSession.questionIds, questionIds)) {
      setAnswers(storedSession.answers ?? {});
      setQuestionTimings(storedSession.questionTimings ?? {});
      setCurrentIndex(Math.min(storedSession.currentIndex ?? 0, questions.length - 1));
      setRemainingSeconds(
        storedSession.remainingSeconds == null
          ? TOTAL_SECONDS
          : Math.max(0, storedSession.remainingSeconds - offlineSeconds)
      );
      setSessionStartedAt(storedSession.startedAt ?? Date.now());
      setLastSavedAt(savedAt ?? Date.now());
      setWasRestored(true);
    } else {
      setSessionStartedAt(Date.now());
      setWasRestored(false);
    }

    setIsSessionHydrated(true);
  }, [category, getStoredExamSessionProgress, isSessionHydrated, isSessionReady, questions]);

  useEffect(() => {
    if (!currentUser || !isSessionHydrated || !questions.length || hasSubmittedRef.current) {
      return;
    }

    const hasAnswers = Object.keys(answers).length > 0;
    const hasTiming = Object.values(questionTimings).some((seconds) => Number(seconds) > 0);
    const hasMeaningfulProgress = hasAnswers || hasTiming || currentIndex > 0 || remainingSeconds < TOTAL_SECONDS;

    if (!hasMeaningfulProgress) {
      return;
    }

    const snapshot = {
      questionIds: questions.map((question) => question.id),
      answers,
      currentIndex,
      remainingSeconds,
      questionTimings,
      startedAt: sessionStartedAt ?? Date.now(),
      savedAt: Date.now(),
    };

    saveExamSessionProgress(category, snapshot);
    setLastSavedAt(snapshot.savedAt);
  }, [
    answers,
    category,
    currentIndex,
    currentUser,
    isSessionHydrated,
    questionTimings,
    questions,
    remainingSeconds,
    saveExamSessionProgress,
    sessionStartedAt,
  ]);

  function navigateToResults(result, isTimedOut) {
    navigate("/results", {
      replace: true,
      state: {
        timedOut: isTimedOut,
        correct: result.correct,
        wrong: result.wrong,
        percentage: result.percentage,
      },
    });
  }

  useEffect(() => {
    if (!isSessionHydrated || questionFeedStatus !== "ready" || !questions.length || isTimeoutVisible) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      const activeQuestion = questionsRef.current[currentIndexRef.current];
      if (activeQuestion?.id) {
        setQuestionTimings((current) => {
          const nextTimings = {
            ...current,
            [activeQuestion.id]: (current[activeQuestion.id] ?? 0) + 1,
          };
          questionTimingsRef.current = nextTimings;
          return nextTimings;
        });
      }

      setRemainingSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          if (!hasSubmittedRef.current) {
            finalizeExam({ isTimedOut: true, answerMap: answersRef.current, forcedRemaining: 0 });
          }
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isSessionHydrated, questionFeedStatus, questions.length, isTimeoutVisible]);

  const actionLabels = {
    back: t("common.backToPractice"),
    retry: t("common.retryLoading"),
  };

  if (!exam) {
    return (
      <FeedStateCard
        title={t("exam.notFoundTitle")}
        description={t("exam.notFoundDescription")}
        backLabel={actionLabels}
      />
    );
  }

  if (questionFeedStatus === "loading") {
    return (
      <FeedStateCard
        title={t("exam.feedLoadingTitle")}
        description={t("exam.feedLoadingDescription", { provider: questionFeedMeta.provider })}
        backLabel={actionLabels}
      />
    );
  }

  if (questionFeedStatus === "error") {
    return (
      <FeedStateCard
        title={t("exam.feedErrorTitle")}
        description={questionFeedError || t("exam.feedErrorDescription")}
        backLabel={actionLabels}
        isRetryVisible
        onRetry={() => refreshQuestionFeed().catch(() => {})}
      />
    );
  }

  if (!isSessionReady || (!questions.length && questionPool.length)) {
    return (
      <FeedStateCard
        title={t("exam.preparingTitle")}
        description={t("exam.preparingDescription")}
        backLabel={actionLabels}
      />
    );
  }

  if (!questionPool.length) {
    return (
      <FeedStateCard
        title={t("exam.noQuestionsTitle")}
        description={t("exam.noQuestionsDescription", { provider: questionFeedMeta.provider })}
        backLabel={actionLabels}
        isRetryVisible
        onRetry={() => refreshQuestionFeed().catch(() => {})}
      />
    );
  }

  if (!questions.length || !isSessionHydrated) {
    return (
      <FeedStateCard
        title={t("exam.preparingTitle")}
        description={t("exam.preparingDescription")}
        backLabel={actionLabels}
      />
    );
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const remainingCount = questions.length - answeredCount;
  const progressValue = Math.round((answeredCount / questions.length) * 100);
  const isComplete = answeredCount === questions.length;
  const isLastQuestion = currentIndex === questions.length - 1;
  const shouldPromoteFinish = isLastQuestion || isComplete;
  const currentQuestionTime = questionTimings[currentQuestion.id] ?? 0;
  const averageQuestionTime = answeredCount ? Math.round((TOTAL_SECONDS - remainingSeconds) / Math.max(answeredCount, 1)) : 0;

  function handleSubmitAttempt() {
    setDialogMode(isComplete ? "summary" : "incomplete");
  }

  function goToPreviousQuestion() {
    setCurrentIndex((current) => Math.max(current - 1, 0));
  }

  function goToNextQuestion() {
    setCurrentIndex((current) => Math.min(current + 1, questions.length - 1));
  }

  if (isTimeoutVisible) {
    return (
      <PageTransition>
        <Card className="overflow-hidden rounded-[28px] bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white min-[360px]:rounded-[32px]">
          <CardContent className="p-6 text-center min-[360px]:p-8 sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-amber-300">
              <TimerReset className="h-7 w-7" />
            </div>
            <Badge variant="secondary" className="mt-6 bg-white/10 text-white">{t("exam.timeoutBadge")}</Badge>
            <h2 className="mt-4 font-display text-3xl font-semibold min-[360px]:text-4xl">{t("exam.timeoutTitle")}</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/75">{t("exam.timeoutDescription")}</p>
            {timeoutResult ? (
              <div className="mx-auto mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
                <div className="rounded-[24px] bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-sm text-white/70">{t("results.correct")}</p>
                  <p className="mt-2 font-display text-3xl font-semibold">{timeoutResult.correct}</p>
                </div>
                <div className="rounded-[24px] bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-sm text-white/70">{t("results.wrong")}</p>
                  <p className="mt-2 font-display text-3xl font-semibold">{timeoutResult.wrong}</p>
                </div>
                <div className="rounded-[24px] bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-sm text-white/70">{t("results.score")}</p>
                  <p className="mt-2 font-display text-3xl font-semibold">{timeoutResult.percentage}%</p>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="space-y-3 min-[360px]:space-y-4">
      <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
        <Button variant="secondary" className="w-full min-[420px]:w-auto" asChild>
          <Link to="/practice">
            <ArrowLeft className="h-4 w-4" />
            {t("common.backToPractice")}
          </Link>
        </Button>
        <Badge variant="secondary" className="w-fit">{questionFeedMeta.provider}</Badge>
      </div>

      <Card className="overflow-hidden rounded-[28px] bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-600 text-white min-[360px]:rounded-[32px]">
        <CardContent className="grid gap-6 p-5 min-[360px]:p-6 lg:grid-cols-[1fr_220px] lg:items-center sm:gap-8 sm:p-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="secondary" className="bg-white/15 text-white">{exam.name}</Badge>
              <Badge variant="secondary" className="bg-white/15 text-white">{t("exam.questionCount", { count: questions.length })}</Badge>
              <Badge variant="secondary" className="bg-white/15 text-white">{t("exam.separateMode")}</Badge>
            </div>
            <h2 className="mt-5 break-words font-display text-3xl font-semibold leading-tight min-[360px]:text-4xl">{exam.subtitle}</h2>
            <p className="mt-3 max-w-2xl break-words text-white/80">{t("exam.providerDescription", { provider: questionFeedMeta.provider })}</p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm text-white/80">
              <span>{getSaveStatus(lastSavedAt, t)}</span>
              {wasRestored ? <span>{t("exam.sessionRestored")}</span> : null}
              {sessionStartedAt ? <span>{t("exam.startedAt")} {new Date(sessionStartedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span> : null}
            </div>
            <div className="mt-6 max-w-xl">
              <div className="flex flex-col gap-2 text-sm text-white/80 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between">
                <span>{t("exam.answered")}: {answeredCount}</span>
                <span>{t("exam.remaining")}: {remainingCount}</span>
              </div>
              <Progress value={progressValue} className="mt-3 bg-white/20" />
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <TimerRing totalSeconds={TOTAL_SECONDS} remainingSeconds={remainingSeconds} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 xl:grid-cols-[1.4fr_0.6fr] min-[360px]:gap-4">
        <Card className="rounded-[28px] min-[360px]:rounded-[32px]">
          <CardHeader className="p-5 pb-0 min-[360px]:p-6 min-[360px]:pb-0">
            <div className="flex flex-col items-start gap-3 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between">
              <CardTitle>
                {t("exam.question")} {currentIndex + 1} / {questions.length}
              </CardTitle>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{currentQuestion.topic}</Badge>
                <Badge variant="secondary">{t(getDifficultyTranslationKey(currentQuestion.difficulty))}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 p-5 min-[360px]:p-6">
            <AnimatePresence mode="wait">
              <QuestionCard
                key={currentQuestion.id}
                question={currentQuestion}
                selectedAnswer={answers[currentQuestion.id]}
                onSelect={(choice) => setAnswers((current) => ({ ...current, [currentQuestion.id]: choice }))}
              />
            </AnimatePresence>
            <div className="flex flex-col gap-3 md:hidden">
              <Button variant="secondary" className="w-full" onClick={goToPreviousQuestion} disabled={currentIndex === 0}>
                <ArrowLeft className="h-4 w-4" />
                {t("exam.previous")}
              </Button>
              {shouldPromoteFinish ? (
                <>
                  <Button className="w-full" onClick={handleSubmitAttempt}>
                    {t("exam.submit")}
                  </Button>
                  {!isLastQuestion ? (
                    <Button variant="secondary" className="w-full" onClick={goToNextQuestion}>
                      {t("exam.next")}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : null}
                </>
              ) : (
                <>
                  <Button variant="secondary" className="w-full" onClick={handleSubmitAttempt}>
                    {t("exam.submit")}
                  </Button>
                  <Button className="w-full" onClick={goToNextQuestion}>
                    {t("exam.next")}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
            <div className="hidden flex-col gap-3 md:flex">
              <Button
                variant="secondary"
                className="w-full min-[420px]:w-auto"
                onClick={goToPreviousQuestion}
                disabled={currentIndex === 0}
              >
                <ArrowLeft className="h-4 w-4" />
                {t("exam.previous")}
              </Button>
              <div className="grid w-full gap-3 min-[420px]:flex min-[420px]:items-center min-[420px]:justify-start">
                {shouldPromoteFinish ? (
                  <>
                    <Button className="w-full min-[420px]:w-auto" onClick={handleSubmitAttempt}>
                      {t("exam.submit")}
                    </Button>
                    {!isLastQuestion ? (
                      <Button
                        variant="secondary"
                        className="w-full min-[420px]:w-auto"
                        onClick={goToNextQuestion}
                      >
                        {t("exam.next")}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </>
                ) : (
                  <>
                    <Button variant="secondary" className="w-full min-[420px]:w-auto" onClick={handleSubmitAttempt}>
                      {t("exam.submit")}
                    </Button>
                    <Button
                      className="w-full min-[420px]:w-auto"
                      onClick={goToNextQuestion}
                    >
                      {t("exam.next")}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
            </div>
            <div className="hidden gap-3 text-sm text-muted-foreground md:grid min-[420px]:grid-cols-3">
              <div className="rounded-[24px] bg-white/45 p-4 dark:bg-slate-900/50">
                <p>{t("exam.currentQuestionTime")}</p>
                <p className="mt-2 font-display text-2xl font-semibold text-foreground">{formatDuration(currentQuestionTime)}</p>
              </div>
              <div className="rounded-[24px] bg-white/45 p-4 dark:bg-slate-900/50">
                <p>{t("exam.averagePace")}</p>
                <p className="mt-2 font-display text-2xl font-semibold text-foreground">{formatDuration(averageQuestionTime)}</p>
              </div>
              <div className="rounded-[24px] bg-white/45 p-4 dark:bg-slate-900/50">
                <p>{t("exam.savedState")}</p>
                <p className="mt-2 font-display text-xl font-semibold text-foreground">{getSaveStatus(lastSavedAt, t)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 pb-0 min-[360px]:p-6 min-[360px]:pb-0">
            <CardTitle className="flex items-center gap-2 break-words"><Clock3 className="h-5 w-5 shrink-0 text-primary" /> {t("exam.smartNavigation")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 p-4 min-[360px]:p-6">
            <QuestionNavigator questions={questions} answers={answers} currentIndex={currentIndex} onSelect={setCurrentIndex} />
            <div className="rounded-[24px] bg-white/45 p-4 text-sm dark:bg-slate-900/50">
              {isComplete ? (
                <p className="font-medium text-emerald-500">{t("exam.allAnswered")}</p>
              ) : isLastQuestion ? (
                <p className="font-medium text-amber-500">{t("exam.finishPrompt", { remaining: remainingCount })}</p>
              ) : (
                <p className="text-muted-foreground">{t("exam.answerAllPrompt", { count: questions.length })}</p>
              )}
            </div>
            <div className="rounded-[24px] bg-white/45 p-4 text-sm dark:bg-slate-900/50">
              <p className="text-muted-foreground">{t("exam.timingSpread")}</p>
              <div className="mt-3 space-y-2">
                {questions.map((question, index) => (
                  <div key={question.id} className="flex items-center justify-between gap-3">
                    <span className="text-foreground">Q{index + 1}</span>
                    <span>{formatDuration(questionTimings[question.id] ?? 0)}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={dialogMode !== null} onOpenChange={(open) => setDialogMode(open ? dialogMode : null)}>
        {dialogMode !== null ? (
          <DialogContent className="w-[calc(100%-1.5rem)] max-w-lg rounded-[28px] p-5 min-[360px]:p-6">
            {dialogMode === "incomplete" ? (
              <>
                <DialogHeader>
                  <DialogTitle>{t("exam.incompleteTitle")}</DialogTitle>
                  <DialogDescription>
                    {t("exam.incompleteDescription", { remaining: remainingCount })}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[24px] bg-white/45 p-4 dark:bg-slate-900/50">
                    <p className="text-sm text-muted-foreground">{t("exam.answered")}</p>
                    <p className="mt-2 font-display text-3xl font-semibold">{answeredCount}</p>
                  </div>
                  <div className="rounded-[24px] bg-white/45 p-4 dark:bg-slate-900/50">
                    <p className="text-sm text-muted-foreground">{t("exam.remaining")}</p>
                    <p className="mt-2 font-display text-3xl font-semibold">{remainingCount}</p>
                  </div>
                </div>
                <DialogFooter>
                  <Button className="w-full sm:w-auto" onClick={() => setDialogMode(null)}>
                    {t("exam.returnToQuestions")}
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <>
                <DialogHeader>
                  <DialogTitle>{t("exam.summary")}</DialogTitle>
                  <DialogDescription>{t("exam.summaryDescription")}</DialogDescription>
                </DialogHeader>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[24px] bg-white/45 p-4 dark:bg-slate-900/50">
                    <p className="text-sm text-muted-foreground">{t("exam.answered")}</p>
                    <p className="mt-2 font-display text-3xl font-semibold">{answeredCount}</p>
                  </div>
                  <div className="rounded-[24px] bg-white/45 p-4 dark:bg-slate-900/50">
                    <p className="text-sm text-muted-foreground">{t("exam.sessionTime")}</p>
                    <p className="mt-2 font-display text-3xl font-semibold">{formatDuration(TOTAL_SECONDS - remainingSeconds)}</p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="secondary" className="w-full sm:w-auto" onClick={() => setDialogMode(null)}>
                    {t("common.continue")}
                  </Button>
                  <Button
                    className="w-full sm:w-auto"
                    onClick={() => finalizeExam({ isTimedOut: false })}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t("exam.submitting") : t("results.viewReview")}
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        ) : null}
      </Dialog>
    </PageTransition>
  );
}
