import { anthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { VERCEL_STACK_CONTEXT } from "@/lib/agents";

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const { companyName, companyDescription } = await req.json();

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured" },
      { status: 500 }
    );
  }

  try {
    const result = await generateText({
      model: anthropic("claude-sonnet-4-20250514"),
      system: `You are a Corp Dev analyst at Vercel. Your job is to provide updated intelligence on a specific company.

${VERCEL_STACK_CONTEXT}

Return your response as JSON with this exact structure:
{
  "updatedDescription": "string - updated 2-3 sentence description",
  "latestNews": [
    {
      "title": "string",
      "source": "string",
      "date": "string (YYYY-MM-DD)",
      "summary": "string",
      "url": "string (if known)"
    }
  ],
  "updatedSignals": [
    {
      "type": "funding" | "product_launch" | "hiring" | "partnership" | "news",
      "title": "string",
      "date": "string (YYYY-MM-DD)",
      "summary": "string"
    }
  ],
  "updatedRelevanceScore": number,
  "updatedAiCloudRelevance": "string - updated assessment",
  "competitiveMoves": "string - any recent competitive moves or positioning changes"
}`,
      prompt: `Please provide the latest intelligence update on:

Company: ${companyName}
Current Description: ${companyDescription}

What are the latest developments, news, funding updates, product launches, and competitive moves from this company? How does this affect their relevance to Vercel's AI Cloud strategy?

Return as the specified JSON structure.`,
      maxOutputTokens: 2000,
    });

    let parsedResult;
    try {
      const text = result.text;
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
      parsedResult = JSON.parse(jsonMatch[1]?.trim() || text.trim());
    } catch {
      parsedResult = { rawText: result.text };
    }

    return NextResponse.json({ result: parsedResult });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
