import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { toast } from "sonner";

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { t } = useLanguage();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPw) {
      toast.error("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center max-w-md">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl gradient-primary glow-primary mb-4">
            <span className="text-xl font-bold text-primary-foreground">✓</span>
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Check your email</h2>
          <p className="text-muted-foreground text-sm mb-4">We've sent a verification link to <strong>{email}</strong>. Please verify to continue.</p>
          <Link to="/login" className="text-primary hover:underline text-sm">{t.backToLogin}</Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl gradient-primary glow-primary mb-4">
            <span className="text-xl font-bold text-primary-foreground">X</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">xezerAI</h1>
          <p className="text-muted-foreground text-sm mt-1">{t.register}</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4 bg-card border border-border rounded-2xl p-6">
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">{t.name}</label>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground text-sm outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">{t.email}</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground text-sm outline-none focus:border-primary transition-colors" placeholder="name@example.com" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">{t.password}</label>
            <div className="relative">
              <input type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground text-sm outline-none focus:border-primary transition-colors pr-10" placeholder="••••••••" />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">{t.confirmPassword}</label>
            <input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground text-sm outline-none focus:border-primary transition-colors" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl gradient-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50">
            <UserPlus className="h-4 w-4" />
            {loading ? "..." : t.register}
          </button>

          <p className="text-center text-sm text-muted-foreground">
            {t.hasAccount}{" "}
            <Link to="/login" className="text-primary hover:underline">{t.login}</Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
};

export default Register;
