import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type Msg = { role: "user" | "assistant"; content: string };

export interface Conversation {
  id: string;
  title: string;
  date: Date;
}

export function useConversations() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messagesByConv, setMessagesByConv] = useState<Record<string, Msg[]>>({});
  const [loadingConvs, setLoadingConvs] = useState(false);

  const messages = activeId ? messagesByConv[activeId] || [] : [];

  // Load conversations from DB
  useEffect(() => {
    if (!user) {
      setConversations([]);
      setMessagesByConv({});
      setActiveId(null);
      return;
    }
    loadConversations();
  }, [user]);

  const loadConversations = async () => {
    if (!user) return;
    setLoadingConvs(true);
    const { data } = await supabase
      .from("conversations")
      .select("id, title, created_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });
    if (data) {
      setConversations(data.map((c: any) => ({ id: c.id, title: c.title, date: new Date(c.created_at) })));
    }
    setLoadingConvs(false);
  };

  // Load messages when activeId changes
  useEffect(() => {
    if (!activeId || !user || messagesByConv[activeId]) return;
    loadMessages(activeId);
  }, [activeId, user]);

  const loadMessages = async (convId: string) => {
    const { data } = await supabase
      .from("messages")
      .select("role, content")
      .eq("conversation_id", convId)
      .order("created_at", { ascending: true });
    if (data) {
      setMessagesByConv((p) => ({ ...p, [convId]: data as Msg[] }));
    }
  };

  const createConversation = useCallback(async (firstMsg: string): Promise<string> => {
    if (!user) throw new Error("Not authenticated");
    const title = firstMsg.slice(0, 40);
    const { data, error } = await supabase
      .from("conversations")
      .insert({ user_id: user.id, title })
      .select("id")
      .single();
    if (error || !data) throw error || new Error("Failed to create conversation");
    const conv: Conversation = { id: data.id, title, date: new Date() };
    setConversations((p) => [conv, ...p]);
    setActiveId(data.id);
    return data.id;
  }, [user]);

  const saveMessage = useCallback(async (convId: string, msg: Msg) => {
    if (!user) return;
    await supabase.from("messages").insert({
      conversation_id: convId,
      user_id: user.id,
      role: msg.role,
      content: msg.content,
    });
  }, [user]);

  const deleteConversation = useCallback(async (id: string) => {
    await supabase.from("conversations").delete().eq("id", id);
    setConversations((p) => p.filter((c) => c.id !== id));
    setMessagesByConv((p) => { const n = { ...p }; delete n[id]; return n; });
    if (activeId === id) setActiveId(null);
  }, [activeId]);

  const addLocalMessage = useCallback((convId: string, msg: Msg) => {
    setMessagesByConv((p) => ({
      ...p,
      [convId]: [...(p[convId] || []), msg],
    }));
  }, []);

  const updateLastAssistantMessage = useCallback((convId: string, content: string) => {
    setMessagesByConv((p) => {
      const msgs = p[convId] || [];
      const last = msgs[msgs.length - 1];
      if (last?.role === "assistant") {
        return { ...p, [convId]: msgs.map((m, i) => (i === msgs.length - 1 ? { ...m, content } : m)) };
      }
      return { ...p, [convId]: [...msgs, { role: "assistant" as const, content }] };
    });
  }, []);

  return {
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
    loadingConvs,
  };
}
