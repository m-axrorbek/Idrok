import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuthContext } from "@/context/AuthContext";
import { examCatalog, getExamBySlug } from "@/data/exams";
import {
  appendQuestionHistory,
  clearActiveExamSession,
  getActiveExamSession,
  getLatestResult,
  getLeaderboard,
  getLocalizedMessage,
  getQuestionHistory,
  getResultsByUser,
  saveActiveExamSession,
  saveResult,
} from "@/utils/localStorage";
import { loadQuestionFeed } from "@/utils/questionFeed";
import { buildExamSessionQuestions, EXAM_SESSION_QUESTION_COUNT } from "@/utils/questionSession";
import { calculateScore } from "@/utils/scoring";

const ExamContext = createContext(null);

function buildQuestionMap(questionPool = []) {
  return new Map(questionPool.map((question) => [question.id, question]));
}

function resolveSessionQuestions(questionPool, questionIds = []) {
  const sessionSize = Math.min(EXAM_SESSION_QUESTION_COUNT, questionPool.length);
  const questionMap = buildQuestionMap(questionPool);
  const resolvedQuestions = questionIds.map((questionId) => questionMap.get(questionId)).filter(Boolean);

  if (resolvedQuestions.length !== sessionSize) {
    return [];
  }

  return resolvedQuestions;
}

function buildQuestionSnapshots(questions = []) {
  return questions.map((question) => ({
    id: question.id,
    topic: question.topic,
    difficulty: question.difficulty,
    question: question.question,
    options: Array.isArray(question.options)
      ? question.options.map((option) => ({
          id: option.id,
          text: option.text,
        }))
      : [],
    correctAnswer: question.correctAnswer,
    explanation: question.explanation ?? "",
  }));
}

export function ExamProvider({ children }) {
  const { currentUser } = useAuthContext();
  const [latestResult, setLatestResult] = useState(() => {
    const storedLatestResult = getLatestResult();
    return storedLatestResult?.userId === currentUser?.id ? storedLatestResult : null;
  });
  const [leaderboard, setLeaderboard] = useState(getLeaderboard());
  const [userResults, setUserResults] = useState([]);
  const [questionFeed, setQuestionFeed] = useState({});
  const [questionFeedMeta, setQuestionFeedMeta] = useState({ provider: "O'quv Markazi", updatedAt: null });
  const [questionFeedStatus, setQuestionFeedStatus] = useState("loading");
  const [questionFeedError, setQuestionFeedError] = useState("");

  useEffect(() => {
    const storedLatestResult = getLatestResult();
    setLatestResult(storedLatestResult?.userId === currentUser?.id ? storedLatestResult : null);
    setLeaderboard(getLeaderboard());
    setUserResults(currentUser ? getResultsByUser(currentUser.id) : []);
  }, [currentUser]);

  const refreshExamData = useCallback(() => {
    const storedLatestResult = getLatestResult();
    setLatestResult(storedLatestResult?.userId === currentUser?.id ? storedLatestResult : null);
    setLeaderboard(getLeaderboard());
    setUserResults(currentUser ? getResultsByUser(currentUser.id) : []);
  }, [currentUser]);

  const refreshQuestionFeed = useCallback(async () => {
    try {
      setQuestionFeedStatus("loading");
      setQuestionFeedError("");
      const feed = await loadQuestionFeed();
      setQuestionFeed(feed.exams);
      setQuestionFeedMeta({
        provider: feed.provider,
        updatedAt: feed.updatedAt,
      });
      setQuestionFeedStatus("ready");
      return feed;
    } catch (error) {
      setQuestionFeed({});
      setQuestionFeedStatus("error");
      setQuestionFeedError(error.message || getLocalizedMessage("exam.feedErrorDescription"));
      throw error;
    }
  }, []);

  useEffect(() => {
    refreshQuestionFeed().catch(() => {});
  }, [refreshQuestionFeed]);

  const getQuestionPoolByCategory = useCallback(
    (category) => questionFeed[category] ?? [],
    [questionFeed]
  );

  const startExamSession = useCallback(
    (category) => {
      const questionPool = questionFeed[category] ?? [];

      if (!questionPool.length) {
        return [];
      }

      const currentUserId = currentUser?.id;
      const storedSession = currentUserId ? getActiveExamSession(currentUserId, category) : null;
      const offlineSeconds = storedSession?.savedAt
        ? Math.max(0, Math.floor((Date.now() - storedSession.savedAt) / 1000))
        : 0;
      const isExpiredStoredSession = Boolean(
        storedSession
        && storedSession.remainingSeconds != null
        && storedSession.remainingSeconds - offlineSeconds <= 0
      );

      if (isExpiredStoredSession && currentUserId) {
        clearActiveExamSession(currentUserId, category);
      }

      const storedQuestions = storedSession && !isExpiredStoredSession
        ? resolveSessionQuestions(questionPool, storedSession.questionIds)
        : [];

      if (storedSession && !isExpiredStoredSession && !storedQuestions.length && currentUserId) {
        clearActiveExamSession(currentUserId, category);
      }

      if (storedQuestions.length) {
        return storedQuestions;
      }

      const selectedQuestions = buildExamSessionQuestions(questionPool, {
        questionHistory: currentUserId ? getQuestionHistory(currentUserId, category) : [],
        userResults: currentUserId ? getResultsByUser(currentUserId) : [],
        questionCount: EXAM_SESSION_QUESTION_COUNT,
      });


      return selectedQuestions;
    },
    [currentUser?.id, questionFeed]
  );

  const getQuestionsByCategory = useCallback(
    (category) => {
      const currentUserId = currentUser?.id;
      if (!currentUserId) {
        return [];
      }

      const questionPool = questionFeed[category] ?? [];
      if (!questionPool.length) {
        return [];
      }

      const storedSession = getActiveExamSession(currentUserId, category);
      return storedSession ? resolveSessionQuestions(questionPool, storedSession.questionIds) : [];
    },
    [currentUser?.id, questionFeed]
  );

  const getResultQuestions = useCallback(
    (result) => {
      if (!result?.category) {
        return [];
      }

      if (Array.isArray(result.questionSnapshots) && result.questionSnapshots.length) {
        return result.questionSnapshots;
      }

      const questionPool = questionFeed[result.category] ?? [];

      if (Array.isArray(result.questionIds) && result.questionIds.length) {
        const questionMap = buildQuestionMap(questionPool);
        return result.questionIds.map((questionId) => questionMap.get(questionId)).filter(Boolean);
      }

      return questionPool;
    },
    [questionFeed]
  );

  const getStoredExamSessionProgress = useCallback(
    (category) => (currentUser ? getActiveExamSession(currentUser.id, category) : null),
    [currentUser]
  );

  const saveExamSessionProgress = useCallback(
    (category, session) => {
      if (!currentUser) {
        return;
      }

      saveActiveExamSession(currentUser.id, category, session);
    },
    [currentUser]
  );

  const clearExamSessionProgress = useCallback(
    (category) => {
      if (!currentUser) {
        return;
      }

      clearActiveExamSession(currentUser.id, category);
    },
    [currentUser]
  );

  const submitExam = useCallback(({ category, answers, elapsedSeconds, questionTimings = {}, questions: providedQuestions = [] }) => {
    if (!currentUser) {
      throw new Error(getLocalizedMessage("errors.noActiveSession"));
    }

    const questions = Array.isArray(providedQuestions) && providedQuestions.length
      ? providedQuestions
      : getQuestionsByCategory(category);

    if (!questions.length) {
      throw new Error(getLocalizedMessage("errors.questionsNotReady"));
    }

    const scorePayload = calculateScore(questions, answers, questionTimings);
    const questionIds = questions.map((question) => question.id);
    const questionTopics = [...new Set(questions.map((question) => question.topic))];
    const result = saveResult({
      ...scorePayload,
      userId: currentUser.id,
      category,
      elapsedSeconds,
      createdAt: new Date().toISOString(),
      questionCount: questions.length,
      questionIds,
      questionTopics,
      questionSnapshots: buildQuestionSnapshots(questions),
      answers,
      questionTimings,
    });

    appendQuestionHistory(currentUser.id, category, questionIds);
    clearActiveExamSession(currentUser.id, category);
    setLatestResult(result);
    setLeaderboard(getLeaderboard());
    setUserResults(getResultsByUser(currentUser.id));
    return result;
  }, [currentUser, getQuestionsByCategory]);

  const contextValue = useMemo(() => ({
    examCatalog,
    latestResult,
    leaderboard,
    userResults,
    questionFeedMeta,
    questionFeedStatus,
    questionFeedError,
    getExamBySlug,
    getQuestionPoolByCategory,
    startExamSession,
    getQuestionsByCategory,
    getResultQuestions,
    getStoredExamSessionProgress,
    saveExamSessionProgress,
    clearExamSessionProgress,
    refreshExamData,
    refreshQuestionFeed,
    submitExam,
  }), [
    latestResult,
    leaderboard,
    userResults,
    questionFeedMeta,
    questionFeedStatus,
    questionFeedError,
    getQuestionPoolByCategory,
    startExamSession,
    getQuestionsByCategory,
    getResultQuestions,
    getStoredExamSessionProgress,
    saveExamSessionProgress,
    clearExamSessionProgress,
    refreshExamData,
    refreshQuestionFeed,
    submitExam,
  ]);

  return (
    <ExamContext.Provider value={contextValue}>
      {children}
    </ExamContext.Provider>
  );
}

export function useExamContext() {
  return useContext(ExamContext);
}
