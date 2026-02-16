import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Image as ImageIcon, Sparkles, Download, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export default function CharacterStudio() {
    const [prompt, setPrompt] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        setLoading(true);
        setImageUrl("");

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;

            if (!token) throw new Error("Not authenticated");

            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-proxy`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    messages: [{ content: prompt }], // DALL-E uses 'prompt' field mapped from this message
                    type: "image",
                }),
            });

            if (!response.ok) throw new Error("Failed to generate image");

            const data = await response.json();
            if (data.data && data.data[0]?.url) {
                setImageUrl(data.data[0].url);
                toast.success("Character generated!");
            } else {
                throw new Error("No image data received");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to generate character. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex items-center gap-2 mb-1">
                    <ImageIcon className="h-5 w-5 text-pink-400" />
                    <span className="text-sm font-medium text-pink-400">Character Studio</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Character Creator</h1>
                <p className="mt-1 text-muted-foreground">Visualize your characters with AI-generated portraits</p>
            </motion.div>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* Input */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-4"
                >
                    <div className="rounded-xl border border-border/50 bg-card/50 p-6 space-y-4 h-full">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Character Prompt</label>
                            <Textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Describe your character in detail (e.g., 'A cyberpunk street samurai with neon blue hair, wearing a tactical jacket, standing in a rainy alleyway...')"
                                className="min-h-[200px] resize-none bg-background/50 transition-all duration-200 focus:bg-background"
                            />
                        </div>
                        <Button
                            onClick={handleGenerate}
                            disabled={!prompt.trim() || loading}
                            className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md hover:opacity-90 transition-all duration-300"
                        >
                            {loading ? (
                                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Sparkles className="mr-2 h-4 w-4" />
                            )}
                            {loading ? "Generating..." : "Generate Character"}
                        </Button>
                        <p className="text-xs text-muted-foreground text-center">
                            Powered by DALL-E 3. Generation may take 10-15 seconds.
                        </p>
                    </div>
                </motion.div>

                {/* Output */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-center justify-center rounded-xl border border-border/50 bg-card/50 p-6 min-h-[400px] relative overflow-hidden group"
                >
                    {loading ? (
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative h-16 w-16">
                                <div className="absolute inset-0 rounded-full border-4 border-pink-500/20" />
                                <div className="absolute inset-0 rounded-full border-4 border-t-pink-500 animate-spin" />
                            </div>
                            <p className="text-sm text-muted-foreground animate-pulse">Dreaming up your character...</p>
                        </div>
                    ) : imageUrl ? (
                        <div className="relative w-full h-full flex items-center justify-center">
                            <img
                                src={imageUrl}
                                alt="Generated Character"
                                className="max-h-[500px] w-auto rounded-lg shadow-2xl transition-transform duration-500 group-hover:scale-[1.02]"
                            />
                            <a
                                href={imageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute bottom-4 right-4 flex items-center gap-2 rounded-lg bg-black/50 backdrop-blur-md px-4 py-2 text-sm font-medium text-white transition-opacity opacity-0 group-hover:opacity-100 hover:bg-black/70"
                            >
                                <Download className="h-4 w-4" />
                                Full Size
                            </a>
                        </div>
                    ) : (
                        <div className="text-center text-muted-foreground/50">
                            <ImageIcon className="mx-auto h-16 w-16 mb-4 opacity-20" />
                            <p>Your creation will appear here</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
