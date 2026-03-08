import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { toast } from "sonner";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl gradient-primary glow-primary mb-4">
            <span className="text-xl font-bold text-primary-foreground">X</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">xezerAI</h1>
          <p className="text-muted-foreground text-sm mt-1">{t.forgotPassword}</p>
        </div>

        {sent ? (
          <div className="text-center bg-card border border-border rounded-2xl p-6">
            <Mail className="h-10 w-10 text-primary mx-auto mb-3" />
            <p className="text-foreground font-medium mb-1">Check your email</p>
            <p className="text-muted-foreground text-sm mb-4">We've sent a password reset link to <strong>{email}</strong>.</p>
            <Link to="/login" className="text-primary hover:underline text-sm">{t.backToLogin}</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 bg-card border border-border rounded-2xl p-6">
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">{t.email}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground text-sm outline-none focus:border-primary transition-colors" placeholder="name@example.com" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl gradient-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
              {loading ? "..." : t.resetPassword}
            </button>
            <p className="text-center text-sm">
              <Link to="/login" className="text-primary hover:underline">{t.backToLogin}</Link>
            </p>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
