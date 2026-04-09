import { createContext, useContext, useState } from "react";
import { translations } from "@/data/translations";
import { STORAGE_KEYS } from "@/utils/localStorage";

const LanguageContext = createContext(null);

function getTranslationValue(language, path) {
  return path.split(".").reduce((value, key) => value?.[key], translations[language]);
}

function interpolateValue(value, params = {}) {
  if (typeof value !== "string") {
    return value;
  }

  return Object.entries(params).reduce(
    (result, [key, replacement]) => result.replaceAll(`{${key}}`, String(replacement)),
    value
  );
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => window.localStorage.getItem(STORAGE_KEYS.language) ?? "uz");

  const changeLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    window.localStorage.setItem(STORAGE_KEYS.language, nextLanguage);
  };

  const t = (path, params = {}) => {
    const value = getTranslationValue(language, path) ?? getTranslationValue("en", path) ?? path;
    return interpolateValue(value, params);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: changeLanguage,
        toggleLanguage: () => changeLanguage(language === "en" ? "uz" : "en"),
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguageContext() {
  return useContext(LanguageContext);
}
