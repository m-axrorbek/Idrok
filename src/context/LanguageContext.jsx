import { createContext, useContext, useState } from "react";
import { translations } from "@/data/translations";
import { STORAGE_KEYS } from "@/utils/localStorage";

const LanguageContext = createContext(null);

function getTranslationValue(language, path) {
  return path.split(".").reduce((value, key) => value?.[key], translations[language]);
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => window.localStorage.getItem(STORAGE_KEYS.language) ?? "en");

  const changeLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    window.localStorage.setItem(STORAGE_KEYS.language, nextLanguage);
  };

  const t = (path) => getTranslationValue(language, path) ?? getTranslationValue("en", path) ?? path;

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
