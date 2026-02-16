import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, Command } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

export default function Index() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [input, setInput] = useState("");

  const suggestions = [
    { label: "Optimize a prompt", action: () => navigate("/optimize") },
    { label: "Create a character", action: () => navigate("/character") },
    { label: "Write a PRD", action: () => navigate("/prd") },
    { label: "Browse templates", action: () => navigate("/templates") },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      navigate(`/optimize?prompt=${encodeURIComponent(input)}`);
    }
  };

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  })();

  const firstName = user?.email?.split("@")[0] || "there";

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] max-w-3xl mx-auto px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full space-y-8 text-center"
      >
        {/* Hero Text */}
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
            {greeting}, {firstName}
          </h1>
          <p className="text-xl text-muted-foreground">
            How can I help you forge your ideas today?
          </p>
        </div>

        {/* Input Area */}
        <form onSubmit={handleSearch} className="relative w-full max-w-2xl mx-auto group">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-2xl blur-xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <div className="relative flex items-center bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl shadow-lg transition-all duration-300 focus-within:shadow-2xl focus-within:border-primary/50">
            <Sparkles className="ml-4 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Prompt Forge..."
              className="w-full bg-transparent border-none px-4 py-4 text-lg focus:ring-0 placeholder:text-muted-foreground/50"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="mr-2 p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-50 disabled:hover:bg-primary/10 disabled:hover:text-primary transition-all duration-200"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </form>

        {/* Suggestions */}
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((suggestion, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              onClick={suggestion.action}
              className="px-4 py-2 rounded-full border border-border/50 bg-card/30 hover:bg-card hover:border-primary/30 text-sm text-muted-foreground hover:text-foreground transition-all duration-200"
            >
              {suggestion.label}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
