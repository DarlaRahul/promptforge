const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;

if (!apiKey) {
    console.error("❌ Error: OPENROUTER_API_KEY (or OPENAI_API_KEY) is not set.");
    console.error("Please set the environment variable.");
    process.exit(1);
}

console.log("Using API Key: " + apiKey.substring(0, 5) + "...");

const prompt = "A cyberpunk street samurai with neon blue hair, wearing a tactical jacket, standing in a rainy alleyway";

console.log(`Sending request to OpenRouter for prompt: "${prompt}"...`);

async function run() {
    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "https://github.com/lovable/promptforge",
                "X-Title": "PromptForge Test Script",
            },
            body: JSON.stringify({
                model: "google/gemini-2.0-flash-exp:free",
                messages: [
                    {
                        role: "user",
                        content: [
                            {
                                type: "text",
                                text: prompt
                            }
                        ]
                    }
                ],
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ API Error (${response.status}):`, errorText);
            process.exit(1);
        }

        const data = await response.json();
        console.log("✅ Response received!");

        const content = data.choices?.[0]?.message?.content || "";
        console.log("\n--- Content from AI ---");
        console.log(content);
        console.log("------------------------");

        let imageUrl = "";
        const markdownMatch = content.match(/!\[.*?\]\((.*?)\)/);
        if (markdownMatch && markdownMatch[1]) {
            imageUrl = markdownMatch[1];
        } else if (content.startsWith("http")) {
            imageUrl = content.trim();
        }

        if (imageUrl) {
            console.log(`\n✅ Successfully extracted Image URL: ${imageUrl}`);
        } else {
            console.error("\n❌ Failed to extract image URL from content.");
        }

    } catch (error) {
        console.error("❌ Unexpected error:", error);
    }
}

run();
