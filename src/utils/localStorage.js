import { generateId } from "@/lib/utils";
import { translations } from "@/data/translations";

export const STORAGE_KEYS = {
  users: "idrok_users",
  currentUser: "idrok_current_user",
  results: "idrok_results",
  theme: "idrok_theme",
  language: "idrok_language",
  latestResult: "idrok_latest_result",
  mockLeaderboard: "idrok_mock_leaderboard",
  questionHistory: "idrok_question_history",
  activeExamSessions: "idrok_active_exam_sessions",
};

const LEGACY_STORAGE_PREFIX = ["bilim", "score"].join("");

const LEGACY_STORAGE_KEYS = {
  users: `${LEGACY_STORAGE_PREFIX}_users`,
  currentUser: `${LEGACY_STORAGE_PREFIX}_current_user`,
  results: `${LEGACY_STORAGE_PREFIX}_results`,
  theme: `${LEGACY_STORAGE_PREFIX}_theme`,
  language: `${LEGACY_STORAGE_PREFIX}_language`,
  latestResult: `${LEGACY_STORAGE_PREFIX}_latest_result`,
  mockLeaderboard: `${LEGACY_STORAGE_PREFIX}_mock_leaderboard`,
  questionHistory: `${LEGACY_STORAGE_PREFIX}_question_history`,
  activeExamSessions: `${LEGACY_STORAGE_PREFIX}_active_exam_sessions`,
};

const DEMO_USER_IDS = new Set([
  "student-demo-1",
  "teacher-demo-1",
  "student-demo-2",
  "student-demo-3",
  "student-demo-4",
]);

const DEMO_EMAILS = new Set([
  "student@idrok.uz",
  "teacher@idrok.uz",
  "madina@example.com",
  "rustam@example.com",
  "sevara@example.com",
]);

const EXAM_CATEGORIES = ["milliy-sertifikat", "ielts", "cefr", "sat"];

const MOCK_STUDENTS = [
  { id: "mock-student-1", name: "Aziza Karimova", scoreBase: 87, testsBase: 7 },
  { id: "mock-student-2", name: "Sardor Qodirov", scoreBase: 81, testsBase: 5 },
  { id: "mock-student-3", name: "Madina Tohirova", scoreBase: 78, testsBase: 6 },
  { id: "mock-student-4", name: "Bekzod Islomov", scoreBase: 74, testsBase: 4 },
  { id: "mock-student-5", name: "Sevinch Mamatqulova", scoreBase: 84, testsBase: 8 },
  { id: "mock-student-6", name: "Javohir Raximov", scoreBase: 76, testsBase: 5 },
];

function readStorage(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function migrateLegacyStorage() {
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    const legacyKey = LEGACY_STORAGE_KEYS[name];
    const legacyValue = legacyKey ? window.localStorage.getItem(legacyKey) : null;

    if (window.localStorage.getItem(key) === null && legacyValue !== null) {
      window.localStorage.setItem(key, legacyValue);
    }
  });
}

function getTranslationValue(language, path) {
  return path.split(".").reduce((value, key) => value?.[key], translations[language]);
}

function interpolateMessage(value, params = {}) {
  if (typeof value !== "string") {
    return value;
  }

  return Object.entries(params).reduce(
    (result, [key, replacement]) => result.replaceAll(`{${key}}`, String(replacement)),
    value
  );
}

export function getLocalizedMessage(path, params = {}) {
  const language = window.localStorage.getItem(STORAGE_KEYS.language) === "uz" ? "uz" : "en";
  const value = getTranslationValue(language, path) ?? getTranslationValue("en", path) ?? path;
  return interpolateMessage(value, params);
}

function normalizeQuestionIdList(questionIds) {
  if (!Array.isArray(questionIds)) {
    return [];
  }

  return questionIds
    .filter((questionId) => typeof questionId === "string" && questionId.trim())
    .map((questionId) => questionId.trim());
}

function normalizeAnswerMap(answers) {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(answers).filter(
      ([questionId, answerId]) =>
        typeof questionId === "string" && questionId.trim() && typeof answerId === "string" && answerId.trim()
    )
  );
}

function normalizeTimingMap(questionTimings) {
  if (!questionTimings || typeof questionTimings !== "object" || Array.isArray(questionTimings)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(questionTimings).map(([questionId, seconds]) => [
      questionId,
      Number.isFinite(Number(seconds)) ? Math.max(0, Math.round(Number(seconds))) : 0,
    ])
  );
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getLastName(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts[parts.length - 1] ?? "";
}

export function isLikelyFemaleProfile(name = "") {
  return getLastName(name).toLowerCase().endsWith("a");
}

export function getDefaultAvatarForName(name = "Idrok Student") {
  const cleanName = name.trim() || "Idrok Student";
  const style = isLikelyFemaleProfile(cleanName) ? "lorelei" : "adventurer-neutral";
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(cleanName)}`;
}

function normalizeUserRecord(user) {
  if (!user) {
    return user;
  }

  const avatarSource = user.avatarSource === "uploaded" ? "uploaded" : "generated";
  const avatar = avatarSource === "uploaded" && user.avatar
    ? user.avatar
    : getDefaultAvatarForName(user.name);

  return {
    ...user,
    role: "student",
    avatar,
    avatarSource,
  };
}

function syncUsers() {
  const existingUsers = readStorage(STORAGE_KEYS.users, []);
  const normalizedUsers = existingUsers.map(normalizeUserRecord);

  if (JSON.stringify(existingUsers) !== JSON.stringify(normalizedUsers)) {
    writeStorage(STORAGE_KEYS.users, normalizedUsers);
  }

  return normalizedUsers;
}

function getMockLeaderboardRows() {
  const stored = readStorage(STORAGE_KEYS.mockLeaderboard, []);

  if (Array.isArray(stored) && stored.length) {
    return stored;
  }

  return refreshMockLeaderboard();
}

export function refreshMockLeaderboard() {
  const rows = MOCK_STUDENTS.map((student) => {
    const bestScore = clamp(student.scoreBase + randomBetween(-8, 6), 38, 97);
    const testsTaken = clamp(student.testsBase + randomBetween(-2, 3), 1, 14);
    const averageScore = clamp(bestScore - randomBetween(2, 15), 30, bestScore);

    return {
      id: student.id,
      name: student.name,
      avatar: getDefaultAvatarForName(student.name),
      testsTaken,
      bestScore,
      averageScore,
      latestCategory: EXAM_CATEGORIES[randomBetween(0, EXAM_CATEGORIES.length - 1)],
      isMock: true,
    };
  });

  writeStorage(STORAGE_KEYS.mockLeaderboard, rows);
  return rows;
}

function removeDemoContent() {
  const existingUsers = readStorage(STORAGE_KEYS.users, []);
  const cleanUsers = existingUsers.filter(
    (user) => !DEMO_USER_IDS.has(user.id) && !DEMO_EMAILS.has(user.email?.toLowerCase())
  );

  const existingResults = readStorage(STORAGE_KEYS.results, []);
  const cleanResults = existingResults.filter(
    (result) => !String(result.id).startsWith("result-demo-") && !DEMO_USER_IDS.has(result.userId)
  );

  const existingQuestionHistory = readStorage(STORAGE_KEYS.questionHistory, {});
  const cleanQuestionHistory = Object.fromEntries(
    Object.entries(existingQuestionHistory).filter(([userId]) => !DEMO_USER_IDS.has(userId))
  );

  const existingActiveExamSessions = readStorage(STORAGE_KEYS.activeExamSessions, {});
  const cleanActiveExamSessions = Object.fromEntries(
    Object.entries(existingActiveExamSessions).filter(([userId]) => !DEMO_USER_IDS.has(userId))
  );

  writeStorage(STORAGE_KEYS.users, cleanUsers);
  writeStorage(STORAGE_KEYS.results, cleanResults);
  writeStorage(STORAGE_KEYS.questionHistory, cleanQuestionHistory);
  writeStorage(STORAGE_KEYS.activeExamSessions, cleanActiveExamSessions);

  const session = readStorage(STORAGE_KEYS.currentUser, null);
  if (session?.id && !cleanUsers.some((user) => user.id === session.id)) {
    window.localStorage.removeItem(STORAGE_KEYS.currentUser);
  }

  const latestResult = readStorage(STORAGE_KEYS.latestResult, null);
  if (latestResult?.id && String(latestResult.id).startsWith("result-demo-")) {
    window.localStorage.removeItem(STORAGE_KEYS.latestResult);
  }
}

export function initializeStorage() {
  migrateLegacyStorage();

  if (!window.localStorage.getItem(STORAGE_KEYS.users)) {
    writeStorage(STORAGE_KEYS.users, []);
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.results)) {
    writeStorage(STORAGE_KEYS.results, []);
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.questionHistory)) {
    writeStorage(STORAGE_KEYS.questionHistory, {});
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.activeExamSessions)) {
    writeStorage(STORAGE_KEYS.activeExamSessions, {});
  }

  removeDemoContent();
  syncUsers();

  refreshMockLeaderboard();

  if (!window.localStorage.getItem(STORAGE_KEYS.theme)) {
    window.localStorage.setItem(STORAGE_KEYS.theme, "dark");
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.language)) {
    window.localStorage.setItem(STORAGE_KEYS.language, "uz");
  }
}

export function getUsers() {
  return syncUsers();
}

export function getCurrentUser() {
  const session = readStorage(STORAGE_KEYS.currentUser, null);
  if (!session?.id) {
    return null;
  }

  return getUsers().find((user) => user.id === session.id) ?? null;
}

export function registerUser(payload) {
  const users = getUsers();
  const email = payload.email.trim().toLowerCase();
  const existingUser = users.find((user) => user.email.toLowerCase() === email);

  if (existingUser) {
    throw new Error(getLocalizedMessage("errors.accountExists"));
  }

  const cleanName = payload.name.trim();
  const uploadedAvatar = payload.avatar?.trim();
  const user = normalizeUserRecord({
    id: generateId("user"),
    name: cleanName,
    email,
    password: payload.password,
    role: "student",
    avatar: uploadedAvatar || getDefaultAvatarForName(cleanName),
    avatarSource: uploadedAvatar ? "uploaded" : "generated",
  });

  const updatedUsers = [...users, user];
  writeStorage(STORAGE_KEYS.users, updatedUsers);
  writeStorage(STORAGE_KEYS.currentUser, { id: user.id });
  refreshMockLeaderboard();
  return user;
}

export function loginUser({ email, password }) {
  const user = getUsers().find(
    (entry) => entry.email.toLowerCase() === email.trim().toLowerCase() && entry.password === password
  );

  if (!user) {
    throw new Error(getLocalizedMessage("errors.invalidCredentials"));
  }

  writeStorage(STORAGE_KEYS.currentUser, { id: user.id });
  refreshMockLeaderboard();
  return user;
}

export function updateUserProfile(userId, payload) {
  if (!userId) {
    throw new Error(getLocalizedMessage("errors.noActiveSession"));
  }

  if (!payload || typeof payload !== "object") {
    throw new Error(getLocalizedMessage("errors.invalidProfilePayload"));
  }

  const users = getUsers();
  const currentUser = users.find((user) => user.id === userId);

  if (!currentUser) {
    throw new Error(getLocalizedMessage("errors.userNotFound"));
  }

  const nextName = typeof payload.name === "string" ? payload.name.trim() : currentUser.name;
  const nextEmail = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : currentUser.email;
  const nextPasswordCandidate = typeof payload.password === "string" ? payload.password.trim() : "";

  if (!nextName) {
    throw new Error(getLocalizedMessage("errors.nameRequired"));
  }

  if (!nextEmail) {
    throw new Error(getLocalizedMessage("errors.emailRequired"));
  }

  const conflictingUser = users.find(
    (user) => user.id !== userId && user.email.toLowerCase() === nextEmail
  );

  if (conflictingUser) {
    throw new Error(getLocalizedMessage("errors.accountExists"));
  }

  if (nextPasswordCandidate && nextPasswordCandidate.length < 6) {
    throw new Error(getLocalizedMessage("errors.passwordMinLength"));
  }

  let nextAvatar = currentUser.avatar;
  let nextAvatarSource = currentUser.avatarSource === "uploaded" ? "uploaded" : "generated";

  if (typeof payload.avatar === "string") {
    const cleanAvatar = payload.avatar.trim();
    nextAvatar = cleanAvatar || getDefaultAvatarForName(nextName);
    nextAvatarSource = cleanAvatar ? "uploaded" : "generated";
  } else if (nextAvatarSource !== "uploaded") {
    nextAvatar = getDefaultAvatarForName(nextName);
    nextAvatarSource = "generated";
  }

  const updatedUser = normalizeUserRecord({
    ...currentUser,
    name: nextName,
    email: nextEmail,
    password: nextPasswordCandidate || currentUser.password,
    avatar: nextAvatar,
    avatarSource: nextAvatarSource,
  });

  writeStorage(
    STORAGE_KEYS.users,
    users.map((user) => (user.id === userId ? updatedUser : user))
  );

  const currentSession = readStorage(STORAGE_KEYS.currentUser, null);
  if (currentSession?.id === userId) {
    writeStorage(STORAGE_KEYS.currentUser, { id: userId });
  }

  refreshMockLeaderboard();
  return updatedUser;
}
export function logoutUser() {
  window.localStorage.removeItem(STORAGE_KEYS.currentUser);
  window.localStorage.removeItem(STORAGE_KEYS.latestResult);
}

export function getAllResults() {
  return readStorage(STORAGE_KEYS.results, []).sort(
    (left, right) => new Date(right.createdAt) - new Date(left.createdAt)
  );
}

export function saveResult(result) {
  const results = getAllResults();
  const completeResult = {
    ...result,
    id: result.id ?? generateId("result"),
  };

  writeStorage(STORAGE_KEYS.results, [completeResult, ...results]);
  writeStorage(STORAGE_KEYS.latestResult, completeResult);
  return completeResult;
}

export function getLatestResult() {
  return readStorage(STORAGE_KEYS.latestResult, null);
}

export function getResultsByUser(userId) {
  return getAllResults().filter((result) => result.userId === userId);
}

export function getLeaderboard() {
  const users = getUsers().filter((user) => user.role === "student");
  const results = getAllResults();
  const realRows = users.map((user) => {
    const userResults = results.filter((result) => result.userId === user.id);
    const averageScore = userResults.length
      ? Math.round(
          userResults.reduce((total, result) => total + result.percentage, 0) / userResults.length
        )
      : 0;

    return {
      id: user.id,
      name: user.name,
      avatar: user.avatar,
      testsTaken: userResults.length,
      bestScore: userResults.length ? Math.max(...userResults.map((result) => result.percentage)) : 0,
      averageScore,
      latestCategory: userResults[0]?.category ?? EXAM_CATEGORIES[0],
      isMock: false,
    };
  });

  return [...realRows, ...getMockLeaderboardRows()]
    .sort((left, right) => {
      if (right.bestScore !== left.bestScore) {
        return right.bestScore - left.bestScore;
      }

      return right.testsTaken - left.testsTaken;
    });
}

export function getQuestionHistory(userId, category) {
  if (!userId || !category) {
    return [];
  }

  const store = readStorage(STORAGE_KEYS.questionHistory, {});
  const categoryHistory = store?.[userId]?.[category];
  return normalizeQuestionIdList(categoryHistory);
}

export function appendQuestionHistory(userId, category, questionIds) {
  if (!userId || !category) {
    return;
  }

  const cleanQuestionIds = normalizeQuestionIdList(questionIds);
  if (!cleanQuestionIds.length) {
    return;
  }

  const store = readStorage(STORAGE_KEYS.questionHistory, {});
  const userHistory = store?.[userId] && typeof store[userId] === "object" ? store[userId] : {};
  const categoryHistory = Array.isArray(userHistory[category]) ? userHistory[category] : [];

  writeStorage(STORAGE_KEYS.questionHistory, {
    ...store,
    [userId]: {
      ...userHistory,
      [category]: [...categoryHistory, ...cleanQuestionIds].slice(-500),
    },
  });
}

export function getActiveExamSession(userId, category) {
  if (!userId || !category) {
    return null;
  }

  const store = readStorage(STORAGE_KEYS.activeExamSessions, {});
  const session = store?.[userId]?.[category];

  if (!session || typeof session !== "object") {
    return null;
  }

  return {
    questionIds: normalizeQuestionIdList(session.questionIds),
    answers: normalizeAnswerMap(session.answers),
    currentIndex: Number.isFinite(Number(session.currentIndex)) ? Math.max(0, Math.round(Number(session.currentIndex))) : 0,
    remainingSeconds: Number.isFinite(Number(session.remainingSeconds)) ? Math.max(0, Math.round(Number(session.remainingSeconds))) : null,
    questionTimings: normalizeTimingMap(session.questionTimings),
    savedAt: Number.isFinite(Number(session.savedAt)) ? Number(session.savedAt) : null,
    startedAt: Number.isFinite(Number(session.startedAt)) ? Number(session.startedAt) : null,
  };
}

export function saveActiveExamSession(userId, category, session) {
  if (!userId || !category || !session || typeof session !== "object") {
    return;
  }

  const questionIds = normalizeQuestionIdList(session.questionIds);
  if (!questionIds.length) {
    return;
  }

  const store = readStorage(STORAGE_KEYS.activeExamSessions, {});
  const userSessions = store?.[userId] && typeof store[userId] === "object" ? store[userId] : {};

  writeStorage(STORAGE_KEYS.activeExamSessions, {
    ...store,
    [userId]: {
      ...userSessions,
      [category]: {
        questionIds,
        answers: normalizeAnswerMap(session.answers),
        currentIndex: Number.isFinite(Number(session.currentIndex)) ? Math.max(0, Math.round(Number(session.currentIndex))) : 0,
        remainingSeconds: Number.isFinite(Number(session.remainingSeconds)) ? Math.max(0, Math.round(Number(session.remainingSeconds))) : null,
        questionTimings: normalizeTimingMap(session.questionTimings),
        startedAt: Number.isFinite(Number(session.startedAt)) ? Number(session.startedAt) : Date.now(),
        savedAt: Number.isFinite(Number(session.savedAt)) ? Number(session.savedAt) : Date.now(),
      },
    },
  });
}

export function clearActiveExamSession(userId, category) {
  if (!userId || !category) {
    return;
  }

  const store = readStorage(STORAGE_KEYS.activeExamSessions, {});
  const userSessions = store?.[userId];

  if (!userSessions || typeof userSessions !== "object" || !userSessions[category]) {
    return;
  }

  const nextUserSessions = { ...userSessions };
  delete nextUserSessions[category];

  if (Object.keys(nextUserSessions).length) {
    writeStorage(STORAGE_KEYS.activeExamSessions, {
      ...store,
      [userId]: nextUserSessions,
    });
    return;
  }

  const nextStore = { ...store };
  delete nextStore[userId];
  writeStorage(STORAGE_KEYS.activeExamSessions, nextStore);
}