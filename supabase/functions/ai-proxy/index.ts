import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const systemPrompts: Record<string, string> = {
  optimize: `You are an expert prompt engineer. The user will give you a prompt, and you must return a significantly improved, optimized version. Make it clearer, more specific, add constraints, examples, and structure. Format with markdown. Only return the optimized prompt, no explanations.`,
  prd: `You are a senior product manager. Generate a comprehensive Product Requirements Document with these sections in markdown:
# Product Requirements Document
## Overview
## Goals & Objectives
## User Stories
## Technical Stack
## Milestones & Timeline

Be thorough and professional. Use real-world best practices.`,
  refine: `You are an expert prompt engineer. The user will give you a prompt that has already been optimized once. Further refine it: improve clarity, add edge cases, make constraints tighter, and ensure it produces the best possible AI output. Return only the refined prompt in markdown.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, type } = await req.json();
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");

    if (!OPENAI_API_KEY) {
      console.error("OPENAI_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Server configuration error: Missing API Key" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (type === "image") {
      const apiKey = Deno.env.get("OPENROUTER_API_KEY") || Deno.env.get("OPENAI_API_KEY");

      if (!apiKey) {
        console.error("API Key not configured (OPENROUTER_API_KEY or OPENAI_API_KEY)");
        return new Response(
          JSON.stringify({ error: "Server configuration error: Missing API Key" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://github.com/lovable/promptforge", // Optional info for OpenRouter rankings
          "X-Title": "PromptForge",
        },
        body: JSON.stringify({
          model: "google/gemini-2.0-flash-exp:free",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: messages[0].content // The prompt from the frontend
                }
              ]
            }
          ],
        }),
      });

      if (!response.ok) {
        const t = await response.text();
        console.error("OpenRouter API error:", response.status, t);
        return new Response(JSON.stringify({ error: "Image generation failed via OpenRouter" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const data = await response.json();
      console.log("OpenRouter response:", JSON.stringify(data));

      // Extract image URL from the content.
      // Gemini usually returns a markdown link like ![Image](https://...) or just the URL.
      const content = data.choices?.[0]?.message?.content || "";
      let imageUrl = "";

      // Try to find a markdown image syntax
      const markdownMatch = content.match(/!\[.*?\]\((.*?)\)/);
      if (markdownMatch && markdownMatch[1]) {
        imageUrl = markdownMatch[1];
      } else if (content.startsWith("http")) {
        // Assume the whole content is a URL if it starts with http
        imageUrl = content.trim();
      } else {
        // Fallback: check if there's an 'image' field in the response (some models might do this)
        // or verify if we need to parse base64.
        // For now, if we can't find a URL, we'll log it and return an error or the raw content for debugging.
        console.error("Could not parse image URL from content:", content);
      }

      if (!imageUrl) {
        // If we failed to extract, return error
        return new Response(JSON.stringify({ error: "Failed to parse generated image URL" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Return in the format the frontend expects: { data: [{ url: "..." }] }
      return new Response(JSON.stringify({ data: [{ url: imageUrl }] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = systemPrompts[type] || systemPrompts.optimize;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("OpenAI API error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("ai-proxy error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
