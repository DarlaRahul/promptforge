import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { FileText, Download, Save, RefreshCw, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import StatusIndicator from "@/components/StatusIndicator";
import { streamChat } from "@/lib/ai-stream";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import jsPDF from "jspdf";

export default function PRDGenerator() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [statusMsg, setStatusMsg] = useState("");

  const handleGenerate = async () => {
    if (!description.trim()) return;
    setOutput("");
    setStatus("loading");
    setStatusMsg("Generating PRD...");

    let accumulated = "";
    await streamChat({
      messages: [{ role: "user", content: `Product: ${title || "Untitled"}\n\nDescription: ${description}` }],
      type: "prd",
      onDelta: (text) => {
        accumulated += text;
        setOutput(accumulated);
      },
      onDone: () => {
        setStatus("success");
        setStatusMsg("PRD generated!");
      },
      onError: (err) => {
        setStatus("error");
        setStatusMsg(err);
      },
    });
  };

  const handleRefine = async () => {
    if (!output) return;
    setStatus("loading");
    setStatusMsg("Refining PRD...");
    let accumulated = "";
    setOutput("");
    await streamChat({
      messages: [{ role: "user", content: `Refine and improve this PRD:\n\n${output}` }],
      type: "prd",
      onDelta: (text) => {
        accumulated += text;
        setOutput(accumulated);
      },
      onDone: () => {
        setStatus("success");
        setStatusMsg("PRD refined!");
      },
      onError: (err) => {
        setStatus("error");
        setStatusMsg(err);
      },
    });
  };

  const handleSave = async () => {
    if (!user || !output) return;
    const { error } = await supabase.from("saved_prds").insert({
      user_id: user.id,
      title: title || "Untitled PRD",
      content: output,
    });
    if (error) toast.error("Failed to save");
    else toast.success("PRD saved!");
  };

  const exportMarkdown = () => {
    const blob = new Blob([output], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "prd"}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Markdown downloaded!");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const lines = doc.splitTextToSize(output, 180);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    let y = 15;
    for (const line of lines) {
      if (y > 280) { doc.addPage(); y = 15; }
      doc.text(line, 15, y);
      y += 5;
    }
    doc.save(`${title || "prd"}.pdf`);
    toast.success("PDF downloaded!");
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <FileText className="h-5 w-5 text-purple-400" />
          <span className="text-sm font-medium text-purple-400">AI Generator</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">PRD Generator</h1>
        <p className="mt-1 text-muted-foreground">Generate comprehensive Product Requirements Documents</p>
      </motion.div>

      {/* Input Form */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl border border-border/50 bg-card/50 p-6 space-y-5"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Product Name</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. TaskMaster Pro"
              className="max-w-md h-11 bg-background/50 transition-all duration-200 focus:bg-background"
            />
            <p className="text-xs text-muted-foreground">Give your product a clear, memorable name.</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Product Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your product idea..."
              className="min-h-[150px] resize-none bg-background/50 transition-all duration-200 focus:bg-background"
            />
            <div className="flex gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-primary">Tip:</span>
              <span>Include target audience, key features, platform (web/mobile), and success metrics for a comprehensive PRD.</span>
            </div>
          </div>
        </div>
        <Button
          onClick={handleGenerate}
          disabled={!description.trim() || status === "loading"}
          className="bg-gradient-secondary text-white shadow-md transition-all duration-200 hover:opacity-90 hover:shadow-lg"
          style={{ backgroundImage: "linear-gradient(135deg, hsl(265, 89%, 60%), hsl(330, 81%, 60%))" }}
        >
          <Sparkles className="mr-2 h-4 w-4" /> Generate PRD
        </Button>
      </motion.div>

      {/* Output */}
      {(output || status === "loading") && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Generated PRD</h2>
            <div className="flex gap-1.5">
              {output && (
                <>
                  <Button size="sm" variant="ghost" onClick={handleRefine} disabled={status === "loading"} className="h-8 px-2.5 text-xs">
                    <RefreshCw className="mr-1 h-3 w-3" /> Refine
                  </Button>
                  <Button size="sm" variant="ghost" onClick={exportMarkdown} className="h-8 px-2.5 text-xs">
                    <Download className="mr-1 h-3 w-3" /> .md
                  </Button>
                  <Button size="sm" variant="ghost" onClick={exportPDF} className="h-8 px-2.5 text-xs">
                    <Download className="mr-1 h-3 w-3" /> PDF
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleSave} className="h-8 px-2.5 text-xs">
                    <Save className="mr-1 h-3 w-3" /> Save
                  </Button>
                </>
              )}
            </div>
          </div>
          <div className="rounded-xl border border-border/50 bg-card/50 p-6">
            {status === "loading" && !output ? (
              <div className="space-y-3">
                <div className="h-4 w-3/4 rounded shimmer" />
                <div className="h-4 w-1/2 rounded shimmer" />
                <div className="h-4 w-5/6 rounded shimmer" />
                <div className="h-4 w-2/3 rounded shimmer" />
                <div className="h-4 w-3/5 rounded shimmer" />
              </div>
            ) : (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{output || "Generating..."}</ReactMarkdown>
              </div>
            )}
          </div>
          <StatusIndicator status={status} message={statusMsg} />
        </motion.div>
      )}
    </div>
  );
}
