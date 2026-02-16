import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Wand2, RefreshCw, Save, Copy, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import StatusIndicator from "@/components/StatusIndicator";
import { streamChat } from "@/lib/ai-stream";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function Optimize() {
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [statusMsg, setStatusMsg] = useState("");

  const handleOptimize = async (type: "optimize" | "refine" = "optimize") => {
    const prompt = type === "refine" ? output : input;
    if (!prompt.trim()) return;
    setOutput("");
    setStatus("loading");
    setStatusMsg(type === "refine" ? "Refining prompt..." : "Optimizing prompt...");

    let accumulated = "";
    await streamChat({
      messages: [{ role: "user", content: prompt }],
      type,
      onDelta: (text) => {
        accumulated += text;
        setOutput(accumulated);
      },
      onDone: () => {
        setStatus("success");
        setStatusMsg("Optimization complete!");
      },
      onError: (err) => {
        setStatus("error");
        setStatusMsg(err);
      },
    });
  };

  const handleSave = async () => {
    if (!user || !output) return;
    const { error } = await supabase.from("saved_prompts").insert({
      user_id: user.id,
      original_prompt: input,
      optimized_prompt: output,
    });
    if (error) toast.error("Failed to save");
    else toast.success("Prompt saved!");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <Wand2 className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-primary">AI Optimizer</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Prompt Optimizer
        </h1>
        <p className="mt-1 text-muted-foreground">
          Transform your prompts into high-performance instructions
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Panel */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          <label className="text-sm font-medium text-foreground">Your Prompt</label>
          <div className="rounded-xl border border-border/50 bg-card/50 p-1 transition-all duration-200 focus-within:border-primary/30 focus-within:glow-sm">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter your prompt here..."
              className="min-h-[280px] resize-none border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
            />
          </div>
          <Button
            onClick={() => handleOptimize("optimize")}
            disabled={!input.trim() || status === "loading"}
            className="w-full bg-gradient-primary text-white shadow-md transition-all duration-200 hover:opacity-90 hover:shadow-lg"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Optimize Prompt
          </Button>
        </motion.div>

        {/* Output Panel */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">Optimized Output</label>
            <div className="flex gap-1.5">
              {output && (
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleOptimize("refine")}
                    disabled={status === "loading"}
                    className="h-8 px-2.5 text-xs"
                  >
                    <RefreshCw className="mr-1 h-3 w-3" /> Refine
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleCopy} className="h-8 px-2.5 text-xs">
                    <Copy className="mr-1 h-3 w-3" /> Copy
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleSave} className="h-8 px-2.5 text-xs">
                    <Save className="mr-1 h-3 w-3" /> Save
                  </Button>
                </>
              )}
            </div>
          </div>
          <div className="relative min-h-[280px] rounded-xl border border-border/50 bg-card/50 p-5">
            {status === "loading" && !output && (
              <div className="space-y-3">
                <div className="h-4 w-3/4 rounded shimmer" />
                <div className="h-4 w-1/2 rounded shimmer" />
                <div className="h-4 w-5/6 rounded shimmer" />
                <div className="h-4 w-2/3 rounded shimmer" />
              </div>
            )}
            {output ? (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{output}</ReactMarkdown>
              </div>
            ) : (
              !status.includes("load") && (
                <p className="text-muted-foreground text-sm">
                  Optimized prompt will appear here...
                </p>
              )
            )}
          </div>
          <StatusIndicator status={status} message={statusMsg} />
        </motion.div>
      </div>
    </div>
  );
}
