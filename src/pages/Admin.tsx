import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { motion } from "framer-motion";
import { Users, MessageSquare, Settings, ArrowLeft, Shield, Trash2, Sun, Moon, BarChart3 } from "lucide-react";

type Tab = "users" | "analytics" | "settings";

interface UserRow {
  id: string;
  full_name: string | null;
  created_at: string;
  email?: string;
}

interface ConvStat {
  total_conversations: number;
  total_messages: number;
  active_users: number;
}

const Admin = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState<Tab>("users");
  const [users, setUsers] = useState<UserRow[]>([]);
  const [stats, setStats] = useState<ConvStat>({ total_conversations: 0, total_messages: 0, active_users: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate("/");
    }
  }, [isAdmin, authLoading, navigate]);

  useEffect(() => {
    if (!isAdmin) return;
    fetchData();
  }, [isAdmin, tab]);

  const fetchData = async () => {
    setLoading(true);
    if (tab === "users") {
      const { data } = await supabase.from("profiles").select("id, full_name, created_at").order("created_at", { ascending: false });
      setUsers((data as UserRow[]) || []);
    }
    if (tab === "analytics") {
      const { data: convs } = await supabase.from("conversations").select("id", { count: "exact" });
      const { data: msgs } = await supabase.from("messages").select("id", { count: "exact" });
      const { data: activeUsers } = await supabase.from("conversations").select("user_id");
      const uniqueUsers = new Set((activeUsers || []).map((r: any) => r.user_id));
      setStats({
        total_conversations: convs?.length || 0,
        total_messages: msgs?.length || 0,
        active_users: uniqueUsers.size,
      });
    }
    setLoading(false);
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this user's data?")) return;
    await supabase.from("conversations").delete().eq("user_id", userId);
    await supabase.from("profiles").delete().eq("id", userId);
    setUsers((u) => u.filter((x) => x.id !== userId));
  };

  if (authLoading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="animate-pulse text-primary">Loading...</div></div>;

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: "users", label: "Users", icon: Users },
    { key: "analytics", label: "Analytics", icon: BarChart3 },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <ArrowLeft className="h-5 w-5 text-muted-foreground" />
          </button>
          <Shield className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-semibold text-foreground">Admin Panel</h1>
          <div className="ml-auto">
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Tab buttons */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                tab === t.key ? "gradient-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Users Tab */}
        {tab === "users" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Name</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium hidden sm:table-cell">ID</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium hidden md:table-cell">Joined</th>
                      <th className="text-right px-4 py-3 text-muted-foreground font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 text-foreground">{u.full_name || "—"}</td>
                        <td className="px-4 py-3 text-muted-foreground font-mono text-xs hidden sm:table-cell">{u.id.slice(0, 8)}...</td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{new Date(u.created_at).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && !loading && (
                      <tr><td colSpan={4} className="text-center py-8 text-muted-foreground">No users found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {tab === "analytics" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Total Users", value: users.length || stats.active_users, icon: Users },
              { label: "Conversations", value: stats.total_conversations, icon: MessageSquare },
              { label: "Messages", value: stats.total_messages, icon: BarChart3 },
            ].map((s, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
                  <s.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{s.value}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Settings Tab */}
        {tab === "settings" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="text-foreground font-medium mb-4">AI Configuration</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm text-foreground">AI Model</p>
                    <p className="text-xs text-muted-foreground">Current model used for responses</p>
                  </div>
                  <span className="text-xs bg-secondary px-3 py-1 rounded-lg text-secondary-foreground font-mono">gemini-3-flash-preview</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm text-foreground">Streaming</p>
                    <p className="text-xs text-muted-foreground">Real-time token streaming</p>
                  </div>
                  <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-lg font-medium">Enabled</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm text-foreground">Languages</p>
                    <p className="text-xs text-muted-foreground">Supported interface languages</p>
                  </div>
                  <span className="text-xs bg-secondary px-3 py-1 rounded-lg text-secondary-foreground">AZ, EN</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Admin;
