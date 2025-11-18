import { generateText } from "ai";

interface MarketData {
  title: string;
  description: string;
  resolutionDate: string;
}

export async function verifyMarketTruth(market: MarketData): Promise<{
  isTrue: boolean;
  confidence: number;
  analysis: string;
  recommendation: string;
}> {
  try {
    const { text } = await generateText({
      model: "openai/gpt-5-mini",
      prompt: `You are a fact-checking AI for a prediction market platform. Analyze this prediction and provide your assessment:

Market Title: ${market.title}
Description: ${market.description}
Resolution Date: ${market.resolutionDate}

Provide:
1. Is this prediction likely to be true? (YES/NO)
2. Your confidence level (0-100)
3. Brief analysis (2-3 sentences)
4. Recommendation for traders (bullish/bearish/neutral)

Format your response as JSON: {"isTrue": boolean, "confidence": number, "analysis": string, "recommendation": string}`,
    });

    const parsed = JSON.parse(text);
    return {
      isTrue: parsed.isTrue,
      confidence: parsed.confidence,
      analysis: parsed.analysis,
      recommendation: parsed.recommendation,
    };
  } catch (error) {
    console.error("[v0] AI verification error:", error);
    return {
      isTrue: false,
      confidence: 0,
      analysis: "Unable to analyze market at this time",
      recommendation: "neutral",
    };
  }
}

export async function generateMarketInsight(marketTitle: string): Promise<string> {
  try {
    const { text } = await generateText({
      model: "openai/gpt-5-mini",
      prompt: `Generate a brief, engaging market insight for this prediction market: "${marketTitle}". Keep it to 1-2 sentences and make it compelling for traders.`,
    });
    return text;
  } catch {
    return "Market analysis unavailable";
  }
}
