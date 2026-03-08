import { FileText, Code2, Languages, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

interface WelcomeScreenProps {
  onSuggestion: (text: string) => void;
}

const WelcomeScreen = ({ onSuggestion }: WelcomeScreenProps) => {
  const { t } = useLanguage();

  const suggestions = [
    { icon: FileText, title: t.suggestion1, sub: t.suggestion1Sub, prompt: "Write me an article about Azerbaijan" },
    { icon: Code2, title: t.suggestion2, sub: t.suggestion2Sub, prompt: "Help me write a React component" },
    { icon: Languages, title: t.suggestion3, sub: t.suggestion3Sub, prompt: "Translate this text to Azerbaijani" },
    { icon: BarChart3, title: t.suggestion4, sub: t.suggestion4Sub, prompt: "Analyze this data for me" },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl gradient-primary glow-primary mb-4">
          <span className="text-2xl font-bold text-primary-foreground">X</span>
        </div>
        <h1 className="text-3xl font-bold text-foreground glow-text">{t.welcome}</h1>
        <p className="text-muted-foreground mt-2">{t.welcomeSub}</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
        {suggestions.map((s, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i, duration: 0.4 }}
            onClick={() => onSuggestion(s.prompt)}
            className="flex flex-col items-start gap-1 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-card/80 transition-all text-left group"
          >
            <s.icon className="h-5 w-5 text-primary mb-1 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium text-foreground">{s.title}</span>
            <span className="text-xs text-muted-foreground">{s.sub}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default WelcomeScreen;
