import { Plus, MessageSquare, Trash2, Sun, Moon, Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";

export interface Conversation {
  id: string;
  title: string;
  date: Date;
}

interface ChatSidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const ChatSidebar = ({ conversations, activeId, onSelect, onNew, onDelete, isOpen, onClose }: ChatSidebarProps) => {
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 md:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -300 }}
        transition={{ type: "spring", damping: 25, stiffness: 250 }}
        className={`fixed md:relative z-50 top-0 left-0 h-full w-[280px] flex flex-col bg-sidebar-bg border-r border-border ${
          !isOpen ? "md:hidden" : ""
        }`}
      >
        {/* Header */}
        <div className="p-4">
          <button
            onClick={onNew}
            className="w-full flex items-center gap-2 px-4 py-3 rounded-xl border border-border hover:border-primary/40 transition-colors text-sm font-medium text-foreground"
          >
            <Plus className="h-4 w-4 text-primary" />
            {t.newChat}
          </button>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-2">
          <p className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">{t.chatHistory}</p>
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => { onSelect(conv.id); onClose(); }}
              className={`group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer mb-0.5 transition-colors ${
                activeId === conv.id
                  ? "bg-sidebar-hover text-foreground"
                  : "text-sidebar-fg hover:bg-sidebar-hover"
              }`}
            >
              <MessageSquare className="h-4 w-4 flex-shrink-0 opacity-50" />
              <span className="flex-1 truncate text-sm">{conv.title}</span>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(conv.id); }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-all"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Bottom controls */}
        <div className="p-3 border-t border-border space-y-2">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-sidebar-hover transition-colors text-sm text-sidebar-fg"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === "dark" ? t.lightMode : t.darkMode}
          </button>
          <button
            onClick={() => setLang(lang === "az" ? "en" : "az")}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-sidebar-hover transition-colors text-sm text-sidebar-fg"
          >
            <Globe className="h-4 w-4" />
            {lang === "az" ? "English" : "Azərbaycan"}
          </button>
        </div>
      </motion.aside>
    </>
  );
};

export default ChatSidebar;
