import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import arcanjoLogo from "@/assets/arcanjos-logo.png";
import { playSound } from "@/utils/sounds";
import { Lock, Mail, User, ArrowRight, ShieldCheck } from "lucide-react";

export default function Login() {
  const { user, signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nome, setNome] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    playSound('click');

    if (isSignUp) {
      const { error } = await signUp(email, password, nome);
      if (error) setError(error.message);
      else setSuccess("Conta criada! Verifique seu email para confirmar.");
    } else {
      const { error } = await signIn(email, password);
      if (error) setError("Email ou senha inválidos.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 relative overflow-hidden font-sans">
      {/* Background Animated Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
            rotate: [0, 90, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-primary/20 blur-[120px] rounded-full" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.05, 0.15, 0.05],
            rotate: [0, -90, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-primary/10 blur-[120px] rounded-full" 
        />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[440px] z-10"
      >
        <div className="glass-panel p-10 rounded-[2.5rem] border-white/5 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] backdrop-blur-3xl relative overflow-hidden">
          {/* Subtle Inner Glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
          
          {/* Logo & Header */}
          <div className="text-center mb-10 relative">
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex justify-center mb-6"
            >
              <div className="relative group">
                <div className="absolute inset-0 bg-primary/40 blur-2xl group-hover:bg-primary/60 transition-all duration-500 rounded-full" />
                <div className="h-20 w-20 relative rounded-2xl flex items-center justify-center bg-black/60 border border-white/10 backdrop-blur-xl group-hover:border-primary/50 transition-colors duration-500 shadow-2xl">
                  <img src={arcanjoLogo} alt="Arcanjos" className="h-12 w-12 invert brightness-200" />
                </div>
              </div>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-2xl font-black text-white uppercase tracking-[0.25em] mb-2"
            >
              Arcanjos<span className="text-primary">Company</span>
            </motion.h1>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center justify-center gap-2"
            >
              <div className="h-[1px] w-4 bg-primary/50" />
              <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest opacity-60">
                {isSignUp ? "Intelligence Command" : "Secure Access Terminal"}
              </span>
              <div className="h-[1px] w-4 bg-primary/50" />
            </motion.div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 lowercase">
            <AnimatePresence mode="wait">
              {isSignUp && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-1"
                >
                  <label className="text-[9px] font-black text-white/40 uppercase tracking-widest ml-1">Identificação</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30 group-focus-within:text-primary transition-colors" />
                    <input
                      type="text"
                      value={nome}
                      onMouseEnter={() => playSound('hover')}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-11 py-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-primary/50 focus:bg-white/[0.05] transition-all"
                      placeholder="seu nome completo"
                      required
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1">
              <label className="text-[9px] font-black text-white/40 uppercase tracking-widest ml-1">Credencial de Acesso</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30 group-focus-within:text-primary transition-colors" />
                <input
                  type="email"
                  value={email}
                  onMouseEnter={() => playSound('hover')}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-11 py-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-primary/50 focus:bg-white/[0.05] transition-all"
                  placeholder="e-mail corporativo"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black text-white/40 uppercase tracking-widest ml-1">Chave Encriptada</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30 group-focus-within:text-primary transition-colors" />
                <input
                  type="password"
                  value={password}
                  onMouseEnter={() => playSound('hover')}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/5 rounded-2xl px-11 py-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-primary/50 focus:bg-white/[0.05] transition-all"
                  placeholder="••••••••••••"
                  required
                  minLength={6}
                />
              </div>
            </div>

            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] font-bold text-primary uppercase text-center tracking-widest py-2 bg-primary/5 border border-primary/20 rounded-xl">
                {error}
              </motion.p>
            )}
            {success && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] font-bold text-positive uppercase text-center tracking-widest py-2 bg-positive/5 border border-positive/20 rounded-xl">
                {success}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onMouseEnter={() => playSound('hover')}
              type="submit"
              disabled={loading}
              className="w-full group relative flex items-center justify-center gap-3 bg-white text-black font-black py-4 rounded-2xl text-xs uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all duration-300 disabled:opacity-50 overflow-hidden shadow-xl"
            >
              <span className="z-10">{loading ? "Processando..." : isSignUp ? "Gerar Acesso" : "Autenticar"}</span>
              {!loading && <ArrowRight className="h-4 w-4 z-10 transition-transform group-hover:translate-x-1" />}
            </motion.button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 flex flex-col items-center gap-4">
            <button
              onClick={() => { playSound('click'); setIsSignUp(!isSignUp); setError(""); setSuccess(""); }}
              className="text-[10px] font-black text-white/40 hover:text-primary transition-colors uppercase tracking-[0.2em]"
            >
              {isSignUp ? "Logar em conta existente" : "Solicitar novas credenciais"}
            </button>
            <div className="flex items-center gap-2 opacity-20">
              <ShieldCheck className="h-3 w-3 text-white" />
              <span className="text-[8px] font-bold text-white uppercase tracking-[0.3em]">AES-256 Bit Encryption Active</span>
            </div>
          </div>
        </div>
        
        {/* Footer info */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ delay: 1 }}
          className="text-center text-[9px] font-bold text-white/50 mt-8 uppercase tracking-[0.4em]"
        >
          © 2024 Arcanjos Company • Elite OS
        </motion.p>
      </motion.div>
    </div>
  );
}
