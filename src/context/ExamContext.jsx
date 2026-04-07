import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuthContext } from "@/context/AuthContext";
import { examCatalog, getExamBySlug } from "@/data/exams";
import {
  appendQuestionHistory,
  clearActiveExamSession,
  getActiveExamSession,
  getLatestResult,
  getLeaderboard,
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

export function ExamProvider({ children }) {
  const { currentUser } = useAuthContext();
  const [latestResult, setLatestResult] = useState(getLatestResult());
  const [leaderboard, setLeaderboard] = useState(getLeaderboard());
  const [userResults, setUserResults] = useState([]);
  const [questionFeed, setQuestionFeed] = useState({});
  const [questionSessions, setQuestionSessions] = useState({});
  const [questionFeedMeta, setQuestionFeedMeta] = useState({ provider: "START O'quv Markazi", updatedAt: null });
  const [questionFeedStatus, setQuestionFeedStatus] = useState("loading");
  const [questionFeedError, setQuestionFeedError] = useState("");

  useEffect(() => {
    setLatestResult(getLatestResult());
    setLeaderboard(getLeaderboard());
    setUserResults(currentUser ? getResultsByUser(currentUser.id) : []);
  }, [currentUser]);

  useEffect(() => {
    setQuestionSessions({});
  }, [currentUser?.id, questionFeed]);

  const refreshExamData = () => {
    setLatestResult(getLatestResult());
    setLeaderboard(getLeaderboard());
    setUserResults(currentUser ? getResultsByUser(currentUser.id) : []);
  };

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
      setQuestionFeedError(error.message || "Questions could not be loaded.");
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
        setQuestionSessions((current) => {
          if (!current[category]) {
            return current;
          }

          const nextSessions = { ...current };
          delete nextSessions[category];
          return nextSessions;
        });
        return [];
      }

      const storedSession = currentUser ? getActiveExamSession(currentUser.id, category) : null;
      const storedQuestions = storedSession
        ? resolveSessionQuestions(questionPool, storedSession.questionIds)
        : [];

      if (storedQuestions.length) {
        setQuestionSessions((current) => ({
          ...current,
          [category]: storedQuestions,
        }));
        return storedQuestions;
      }

      const selectedQuestions = buildExamSessionQuestions(questionPool, {
        questionHistory: currentUser ? getQuestionHistory(currentUser.id, category) : [],
        userResults: currentUser ? getResultsByUser(currentUser.id) : [],
        questionCount: EXAM_SESSION_QUESTION_COUNT,
      });

      setQuestionSessions((current) => ({
        ...current,
        [category]: selectedQuestions,
      }));

      return selectedQuestions;
    },
    [currentUser, questionFeed]
  );

  const getQuestionsByCategory = useCallback(
    (category) => questionSessions[category] ?? [],
    [questionSessions]
  );

  const getResultQuestions = useCallback(
    (result) => {
      if (!result?.category) {
        return [];
      }

      const questionPool = questionFeed[result.category] ?? [];

      if (Array.isArray(result.questionIds) && result.questionIds.length) {
        const questionMap = buildQuestionMap(questionPool);
        return result.questionIds.map((questionId) => questionMap.get(questionId)).filter(Boolean);
      }

      if (questionSessions[result.category]?.length) {
        return questionSessions[result.category];
      }

      return questionPool;
    },
    [questionFeed, questionSessions]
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

  const submitExam = ({ category, answers, elapsedSeconds, questionTimings = {} }) => {
    if (!currentUser) {
      throw new Error("No active user session.");
    }

    const questions = questionSessions[category] ?? [];
    if (!questions.length) {
      throw new Error("This exam does not have a prepared question set yet.");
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
      answers,
      questionTimings,
    });

    appendQuestionHistory(currentUser.id, category, questionIds);
    clearActiveExamSession(currentUser.id, category);
    setLatestResult(result);
    setLeaderboard(getLeaderboard());
    setUserResults(getResultsByUser(currentUser.id));
    return result;
  };

  return (
    <ExamContext.Provider
      value={{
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
      }}
    >
      {children}
    </ExamContext.Provider>
  );
}

export function useExamContext() {
  return useContext(ExamContext);
}
