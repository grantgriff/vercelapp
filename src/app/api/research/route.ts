import { anthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import {
  RESEARCH_AGENT_PROMPT,
  STRUCTURING_AGENT_PROMPT,
  ENRICHMENT_AGENT_PROMPT,
  PRIORITIZATION_AGENT_PROMPT,
} from "@/lib/agents";

export const maxDuration = 300; // 5 minutes for the full pipeline

export async function POST(req: NextRequest) {
  const { query, step, previousData } = await req.json();

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured" },
      { status: 500 }
    );
  }

  try {
    let systemPrompt: string;
    let userMessage: string;
    let model: string;

    switch (step) {
      case "research":
        systemPrompt = RESEARCH_AGENT_PROMPT;
        userMessage = `Research query: "${query}"

Please identify 15-25 startups and early-stage companies relevant to this query that could be potential M&A targets for Vercel. Focus on companies that are:
- Seed to Series B stage preferred
- Building technology that complements or competes with Vercel's AI Cloud
- Have strong engineering teams

Return your findings as the specified JSON structure.`;
        model = "claude-opus-4-20250514";
        break;

      case "structure":
        systemPrompt = STRUCTURING_AGENT_PROMPT;
        userMessage = `Here are the companies found by our research agent. Please categorize each one into the appropriate Vercel stack layer and sub-category.

Research results:
${JSON.stringify(previousData, null, 2)}

Return the categorization as the specified JSON structure.`;
        model = "claude-sonnet-4-20250514";
        break;

      case "enrich":
        systemPrompt = ENRICHMENT_AGENT_PROMPT;
        userMessage = `Here are the categorized companies. Please enrich each one with detailed information for M&A evaluation.

Categorized companies:
${JSON.stringify(previousData, null, 2)}

Return the enriched profiles as the specified JSON structure.`;
        model = "claude-sonnet-4-20250514";
        break;

      case "prioritize":
        systemPrompt = PRIORITIZATION_AGENT_PROMPT;
        userMessage = `Here are the enriched company profiles. Please prioritize them for Vercel's Corp Dev team.

Enriched profiles:
${JSON.stringify(previousData, null, 2)}

Return the prioritized assessment as the specified JSON structure.`;
        model = "claude-sonnet-4-20250514";
        break;

      default:
        return NextResponse.json({ error: "Invalid step" }, { status: 400 });
    }

    const result = await generateText({
      model: anthropic(model),
      system: systemPrompt,
      prompt: userMessage,
      maxOutputTokens: 8000,
    });

    // Try to parse JSON from the response
    let parsedResult;
    try {
      // Extract JSON from the response (handle markdown code blocks)
      const text = result.text;
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
      parsedResult = JSON.parse(jsonMatch[1]?.trim() || text.trim());
    } catch {
      // If parsing fails, return the raw text
      parsedResult = { rawText: result.text };
    }

    return NextResponse.json({
      step,
      result: parsedResult,
      usage: result.usage,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`Agent step ${step} failed:`, message);
    return NextResponse.json(
      { error: `Agent step '${step}' failed: ${message}` },
      { status: 500 }
    );
  }
}
