import { createContext, useContext, useEffect, useState } from "react";
export const languages = {
  English: ["en", "English"],
  Hindi: ["hi", "हिन्दी"],
  Telugu: ["te", "తెలుగు"],
  Tamil: ["ta", "தமிழ்"],
  Kannada: ["kn", "ಕನ್ನಡ"],
  Malayalam: ["ml", "മലയാളം"],
  Marathi: ["mr", "मराठी"],
  Bengali: ["bn", "বাংলা"],
  Punjabi: ["pa", "ਪੰਜਾਬੀ"],
  Gujarati: ["gu", "ગુજરાતી"],
  Odia: ["or", "ଓଡ଼ିଆ"],
  Assamese: ["as", "অসমীয়া"],
  Bodo: ["brx", "बड़ो *"],
  Dogri: ["doi", "डोगरी"],
  Kashmiri: ["ks", "کٲشُر *"],
  Konkani: ["gom", "कोंकणी"],
  Maithili: ["mai", "मैथिली"],
  Manipuri: ["mni-Mtei", "ꯃꯤꯇꯩꯂꯣꯟ"],
  Nepali: ["ne", "नेपाली"],
  Sanskrit: ["sa", "संस्कृतम्"],
  Santali: ["sat", "ᱥᱟᱱᱛᱟᱲᱤ"],
  Sindhi: ["sd", "سنڌي"],
  Urdu: ["ur", "اردو"],
};
export type Translate = (key: string) => string;
export const Language = createContext({
  locale: "en-IN",
  t: ((s: string) => s) as Translate,
});
export const useLanguage = () => useContext(Language);
const dictionaries = import.meta.glob<Record<string, string>>(
  "./locales/*.json",
  { import: "default" },
);
export function usePreferences() {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem("weathergpt-language");
    return saved && Object.hasOwn(languages, saved) ? saved : "English";
  });
  const [entries, setEntries] = useState<Record<string, string>>({});
  const code = languages[lang as keyof typeof languages][0],
    locale = code + "-IN";
  useEffect(() => {
    let active = true;
    const load = dictionaries["./locales/" + code + ".json"];
    if (load)
      load()
        .then((data) => {
          if (active) setEntries(data);
        })
        .catch(() => {
          if (active) setLang("English");
        });
    else setEntries({});
    document.documentElement.lang = locale;
    localStorage.setItem("weathergpt-language", lang);
    window.speechSynthesis?.cancel();
    return () => {
      active = false;
    };
  }, [lang, code, locale]);
  const t: Translate = (key) =>
    Object.hasOwn(entries, key) ? entries[key] : key;
  return { lang, setLang, t, locale };
}
