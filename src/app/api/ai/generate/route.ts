import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const { field, resumeData, experienceIndex } = await request.json();

        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: "AI API key not configured. Please set GROQ_API_KEY in .env.local" },
                { status: 500 }
            );
        }

        let prompt = "";

        if (field === "summary") {
            const name = resumeData.personal_info?.full_name || "the candidate";
            const skills = resumeData.skills?.join(", ") || "various skills";
            const experiences = resumeData.experience
                ?.map(
                    (exp: { position: string; company: string }) =>
                        `${exp.position} at ${exp.company}`
                )
                .filter((s: string) => s.trim() !== " at ")
                .join(", ");

            prompt = `Write a compelling professional resume summary (2-3 sentences) for ${name}. 
Their skills include: ${skills}. 
${experiences ? `Their work experience includes: ${experiences}.` : ""}
Make it professional, impactful, and suitable for an ATS-optimized resume. 
Do not use first person. Do not use markdown formatting. Just return the plain text summary.`;
        } else if (field === "experience_description") {
            const exp = resumeData.experience?.[experienceIndex];
            if (!exp) {
                return NextResponse.json({ error: "Experience not found" }, { status: 400 });
            }

            prompt = `Improve the following job description for a resume. The role is ${exp.position || "a professional"} at ${exp.company || "a company"}.

Current description: "${exp.description || "No description provided"}"

Write 3-4 bullet points that highlight key achievements and responsibilities using strong action verbs and quantifiable results where possible. 
Format each bullet point on a new line starting with "• ".
Do not use markdown. Return only the bullet points as plain text.`;
        } else {
            return NextResponse.json({ error: "Invalid field" }, { status: 400 });
        }

        // Call Groq API (OpenAI-compatible endpoint)
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content:
                            "You are a professional resume writer. Write concise, impactful content optimized for ATS systems. Never use markdown formatting. Return plain text only.",
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                temperature: 0.7,
                max_tokens: 500,
            }),
        });

        if (!response.ok) {
            const errorData = await response.text();
            console.error("Groq API error:", errorData);
            return NextResponse.json(
                { error: "AI generation failed. Check your API key." },
                { status: 500 }
            );
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content?.trim();

        return NextResponse.json({ content });
    } catch (error) {
        console.error("AI generation error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
