import React, { createContext, useContext, useState } from "react";

type Lang = "az" | "en";

const translations = {
  az: {
    appName: "xezerAI",
    newChat: "Yeni söhbət",
    sendMessage: "Mesaj yazın...",
    send: "Göndər",
    today: "Bu gün",
    yesterday: "Dünən",
    previous: "Əvvəlki",
    darkMode: "Qaranlıq rejim",
    lightMode: "İşıqlı rejim",
    language: "Dil",
    welcome: "Salam! Mən xezerAI-yam",
    welcomeSub: "Sizə necə kömək edə bilərəm?",
    suggestion1: "Məqalə yaz",
    suggestion1Sub: "İstənilən mövzuda məqalə",
    suggestion2: "Kod yaz",
    suggestion2Sub: "Proqramlaşdırma köməyi",
    suggestion3: "Tərcümə et",
    suggestion3Sub: "Dillər arası tərcümə",
    suggestion4: "Analiz et",
    suggestion4Sub: "Məlumat təhlili",
    chatHistory: "Söhbət tarixçəsi",
    deleteChat: "Sil",
    settings: "Parametrlər",
    login: "Daxil ol",
    register: "Qeydiyyat",
    forgotPassword: "Şifrəni unutdum",
    email: "E-poçt",
    password: "Şifrə",
    confirmPassword: "Şifrəni təsdiqlə",
    name: "Ad",
    noAccount: "Hesabınız yoxdur?",
    hasAccount: "Hesabınız var?",
    resetPassword: "Şifrəni sıfırla",
    backToLogin: "Girişə qayıt",
    thinking: "Düşünürəm...",
    copy: "Kopyala",
    copied: "Kopyalandı!",
    regenerate: "Yenidən yarat",
  },
  en: {
    appName: "xezerAI",
    newChat: "New Chat",
    sendMessage: "Type a message...",
    send: "Send",
    today: "Today",
    yesterday: "Yesterday",
    previous: "Previous",
    darkMode: "Dark Mode",
    lightMode: "Light Mode",
    language: "Language",
    welcome: "Hello! I'm xezerAI",
    welcomeSub: "How can I help you today?",
    suggestion1: "Write Article",
    suggestion1Sub: "Article on any topic",
    suggestion2: "Write Code",
    suggestion2Sub: "Programming assistance",
    suggestion3: "Translate",
    suggestion3Sub: "Cross-language translation",
    suggestion4: "Analyze",
    suggestion4Sub: "Data analysis",
    chatHistory: "Chat History",
    deleteChat: "Delete",
    settings: "Settings",
    login: "Log In",
    register: "Register",
    forgotPassword: "Forgot Password",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm Password",
    name: "Name",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    resetPassword: "Reset Password",
    backToLogin: "Back to Login",
    thinking: "Thinking...",
    copy: "Copy",
    copied: "Copied!",
    regenerate: "Regenerate",
  },
};

type Translations = typeof translations.en;

interface LanguageContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "az",
  setLang: () => {},
  t: translations.az,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>("az");
  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
