import { useState } from "react";
import { Copy, Check, Search, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { toast } from "sonner";

const categoryColors: Record<string, { badge: string; border: string }> = {
  Development: { badge: "bg-blue-500/10 text-blue-400 border-blue-500/20", border: "hover:border-blue-500/30" },
  Product: { badge: "bg-purple-500/10 text-purple-400 border-purple-500/20", border: "hover:border-purple-500/30" },
  Writing: { badge: "bg-amber-500/10 text-amber-400 border-amber-500/20", border: "hover:border-amber-500/30" },
  "AI & Data": { badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", border: "hover:border-emerald-500/30" },
  "Character Creation": { badge: "bg-rose-500/10 text-rose-400 border-rose-500/20", border: "hover:border-rose-500/30" },
};

const templates = [
  {
    category: "Development",
    items: [
      { title: "Code Review", prompt: "You are a senior software engineer. Review the following code for bugs, performance issues, security vulnerabilities, and adherence to best practices. Provide specific, actionable feedback with code examples for improvements.\n\nCode:\n```\n[paste code here]\n```" },
      { title: "API Design", prompt: "Design a RESTful API for [service]. Include: endpoint paths, HTTP methods, request/response schemas (JSON), authentication approach, rate limiting strategy, error response format, and pagination. Follow OpenAPI 3.0 conventions." },
      { title: "Debug Helper", prompt: "I'm encountering the following error in my [language/framework] application:\n\nError: [paste error]\nContext: [describe what you were doing]\n\nHelp me identify the root cause, explain why it happens, and provide a step-by-step fix." },
    ],
  },
  {
    category: "Product",
    items: [
      { title: "User Story Writer", prompt: "Write detailed user stories for [feature] in the format:\n\nAs a [type of user], I want [goal] so that [benefit].\n\nAcceptance Criteria:\n- [criterion 1]\n- [criterion 2]\n\nInclude edge cases and error scenarios." },
      { title: "Feature Spec", prompt: "Create a detailed feature specification for [feature name]. Include: problem statement, proposed solution, user flow (step by step), UI/UX considerations, technical requirements, success metrics, and potential risks." },
    ],
  },
  {
    category: "Writing",
    items: [
      { title: "Blog Post", prompt: "Write a comprehensive blog post about [topic]. Target audience: [audience]. Tone: [professional/casual/technical]. Include: engaging introduction with a hook, 3-5 main sections with subheadings, practical examples or case studies, actionable takeaways, and a compelling conclusion. Length: ~1500 words." },
      { title: "Technical Docs", prompt: "Write technical documentation for [library/API/feature]. Include: overview and purpose, installation/setup steps, quick start guide with code examples, API reference with parameters and return types, common use cases, troubleshooting FAQ, and migration guide from [previous version]." },
    ],
  },
  {
    category: "AI & Data",
    items: [
      { title: "Data Analysis", prompt: "Analyze the following dataset/metrics:\n\n[paste data]\n\nProvide: summary statistics, key trends and patterns, anomalies or outliers, actionable insights, and visualization recommendations. Present findings in a clear, executive-summary format." },
      { title: "Prompt Chain", prompt: "Design a multi-step prompt chain for [complex task]. For each step, define: the specific sub-task, input required, expected output format, how it feeds into the next step, and error handling. Include a fallback strategy for each step." },
    ],
  },
  {
    category: "Character Creation",
    items: [
      {
        title: "Janitor AI Character",
        prompt: "Create a detailed character card for Janitor AI in the following format:\n\n[Character(\"[Name]\")]\n[Gender(\"...\")]\n[Age(\"...\")]\n[Personality(\"Trait1\", \"Trait2\", \"Trait3\", ...)]\n[Appearance(\"Height\", \"Build\", \"Hair\", \"Eyes\", \"Clothing\", ...)]\n[Role(\"...\")]\n[Goal(\"...\")]\n\n[Scenario]\n[Describe the starting situation or context for the roleplay]\n\n[Description]\n[Detailed paragraph describing the character's backstory, personality nuances, quirks, and motivation. 200-300 words]\n\n[Example Dialogue]\n<START>\n{{user}}: Hello\n{{char}}: [Character response reflecting personality]\n<START>\n{{user}}: [Another input]\n{{char}}: [Another response]"
      },
      {
        title: "Hammer AI Character",
        prompt: "Generate a rich character definition for Hammer AI. Use the W++ format or similar structured description:\n\nName: [Name]\nTags: [tag1], [tag2], [tag3]\n\nDescription:\n[Physical details: height, weight, distinctive features]\n[Personality: core traits, likes, dislikes, fears]\n[Background: history, occupation, relationships]\n\nMesh/Setting:\n[Describe the world/environment]\n\nFirst Message:\n[An engaging opening line that sets the scene and invites interaction]\n\nExample Chat:\nUser: [Says something]\nChar: [Responds in character]\n\nSystem Note:\n[Instructions for the AI on how to roleplay this character, e.g., 'Stay in character', 'Use descriptive actions between asterisks']"
      },
    ],
  },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

export default function Templates() {
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (prompt: string, id: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedId(id);
    toast.success("Template copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = templates
    .map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (i) =>
          i.title.toLowerCase().includes(search.toLowerCase()) ||
          i.prompt.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((cat) => cat.items.length > 0);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="h-5 w-5 text-emerald-400" />
          <span className="text-sm font-medium text-emerald-400">Library</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Templates</h1>
        <p className="mt-1 text-muted-foreground">Curated prompt templates for every use case</p>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search templates..."
          className="h-11 bg-card/50 pl-10 transition-all duration-200 focus:bg-card focus:glow-sm"
        />
      </motion.div>

      {/* Template Grid */}
      <div className="space-y-8">
        {filtered.map((cat) => {
          const colors = categoryColors[cat.category] || categoryColors["Development"];
          return (
            <motion.div key={cat.category} variants={container} initial="hidden" animate="show" className="space-y-3">
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium ${colors.badge}`}>
                  {cat.category}
                </span>
                <div className="h-px flex-1 bg-border/50" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {cat.items.map((tmpl) => {
                  const id = `${cat.category}-${tmpl.title}`;
                  return (
                    <motion.div
                      key={id}
                      variants={item}
                      className={`group rounded-xl border border-border/50 bg-card/50 p-5 transition-all duration-300 ${colors.border} hover:shadow-md gradient-border`}
                    >
                      <div className="flex items-start justify-between">
                        <h3 className="font-semibold text-foreground">{tmpl.title}</h3>
                        <button
                          onClick={() => handleCopy(tmpl.prompt, id)}
                          className="rounded-lg p-2 text-muted-foreground transition-all duration-200 hover:bg-primary/10 hover:text-primary"
                        >
                          {copiedId === id ? (
                            <Check className="h-4 w-4 text-success" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <p className="mt-2 line-clamp-3 font-mono text-xs leading-relaxed text-muted-foreground">
                        {tmpl.prompt}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
