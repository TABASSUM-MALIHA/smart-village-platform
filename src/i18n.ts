import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "app_title": "SmartVillage Platform",
      "welcome": "Welcome to SmartVillage Learning Platform",
      "teacher_dashboard": "Teacher Dashboard",
      "student_dashboard": "Student Modules",
      "offline_ready": "Ready for offline use",
      "language": "Language",
      "progress": "Track Progress",
      "assessments": "Digital Assessments",
      "gamified_learning": "Interactive Lessons",
      "start_learning": "Start Learning",
      "view_metrics": "View Class Metrics",
      "loading": "Loading resources...",
      "home": "Home"
    }
  },
  hi: {
    translation: {
      "app_title": "स्मार्ट विलेज प्लेटफॉर्म",
      "welcome": "स्मार्ट विलेज लर्निंग प्लेटफॉर्म में आपका स्वागत है",
      "teacher_dashboard": "शिक्षक डैशबोर्ड",
      "student_dashboard": "छात्र मॉड्यूल",
      "offline_ready": "ऑफ़लाइन उपयोग के लिए तैयार",
      "language": "भाषा",
      "progress": "प्रगति ट्रैक करें",
      "assessments": "डिजिटल मूल्यांकन",
      "gamified_learning": "इंटरैक्टिव पाठ",
      "start_learning": "सीखना शुरू करें",
      "view_metrics": "कक्षा मेट्रिक्स देखें",
      "loading": "संसाधन लोड हो रहे हैं...",
      "home": "होम"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
