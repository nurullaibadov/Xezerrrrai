import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, LogOut, Shield, User } from "lucide-react";
import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatMessage from "@/components/chat/ChatMessage";
import ChatInput from "@/components/chat/ChatInput";
import WelcomeScreen from "@/components/chat/WelcomeScreen";
import TypingIndicator from "@/components/chat/TypingIndicator";
import { useConversations } from "@/hooks/useConversations";
import { useAuth } from "@/contexts/AuthContext";
import { streamChat } from "@/lib/streamChat";
import { toast } from "sonner";

const Index = () => {
  const { user, loading: authLoading, isAdmin, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    conversations,
    activeId,
    setActiveId,
    messages,
    messagesByConv,
    createConversation,
    saveMessage,
    deleteConversation,
    addLocalMessage,
    updateLastAssistantMessage,
  } = useConversations();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [user, authLoading, navigate]);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }), 50);
  }, []);

  useEffect(scrollToBottom, [messages, scrollToBottom]);

  const handleSend = async (input: string) => {
    if (!user) return;
    let convId = activeId;
    if (!convId) {
      try {
        convId = await createConversation(input);
      } catch {
        toast.error("Failed to create conversation");
        return;
      }
    }

    const userMsg = { role: "user" as const, content: input };
    addLocalMessage(convId, userMsg);
    saveMessage(convId, userMsg);
    setIsLoading(true);

    let assistantSoFar = "";
    const allMsgs = [...(messagesByConv[convId] || []), userMsg];

    try {
      await streamChat({
        messages: allMsgs,
        onDelta: (chunk) => {
          assistantSoFar += chunk;
          updateLastAssistantMessage(convId!, assistantSoFar);
          scrollToBottom();
        },
        onDone: () => {
          setIsLoading(false);
          if (assistantSoFar) {
            saveMessage(convId!, { role: "assistant", content: assistantSoFar });
          }
        },
      });
    } catch (e) {
      setIsLoading(false);
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const handleNewChat = () => {
    setActiveId(null);
    setSidebarOpen(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <ChatSidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={(id) => setActiveId(id)}
        onNew={handleNewChat}
        onDelete={deleteConversation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background/80 backdrop-blur-sm">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <Menu className="h-5 w-5 text-muted-foreground" />
          </button>
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center">
              <span className="text-xs font-bold text-primary-foreground">X</span>
            </div>
            <span className="font-semibold text-foreground">xezerAI</span>
          </div>

          {/* User menu */}
          <div className="ml-auto relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-secondary transition-colors"
            >
              <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
              <span className="text-sm text-foreground hidden sm:block">{profile?.full_name || user.email?.split("@")[0]}</span>
            </button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                <div className="absolute right-0 top-full mt-1 z-50 w-48 bg-card border border-border rounded-xl shadow-lg py-1">
                  {isAdmin && (
                    <button onClick={() => { navigate("/admin"); setShowUserMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors">
                      <Shield className="h-4 w-4 text-primary" />
                      Admin Panel
                    </button>
                  )}
                  <button onClick={() => { signOut(); setShowUserMenu(false); }} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-secondary transition-colors">
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin">
          {messages.length === 0 ? (
            <WelcomeScreen onSuggestion={handleSend} />
          ) : (
            <div className="max-w-3xl mx-auto">
              {messages.map((msg, i) => (
                <ChatMessage key={i} role={msg.role} content={msg.content} />
              ))}
              {isLoading && messages[messages.length - 1]?.role === "user" && <TypingIndicator />}
            </div>
          )}
        </div>

        <ChatInput onSend={handleSend} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default Index;
