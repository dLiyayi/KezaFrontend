import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en/common.json";
import sw from "./locales/sw/common.json";
import fr from "./locales/fr/common.json";

const resources = {
  en: { translation: en },
  sw: { translation: sw },
  fr: { translation: fr },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
