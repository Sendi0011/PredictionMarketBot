import { generateText } from "ai";

interface MarketData {
  title: string;
  description: string;
  resolutionDate: string;
}

interface ResolutionVerification {
  outcome: string;
  isAccurate: boolean;
  confidence: number;
  evidence: string;
  reasoning: string;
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

export async function verifyMarketResolution(
  marketTitle: string,
  description: string,
  proposedOutcome: string
): Promise<ResolutionVerification> {
  try {
    const { text } = await generateText({
      model: "openai/gpt-5-mini",
      prompt: `You are a market resolution verifier. Determine if the proposed outcome is correct for this market:

Market: ${marketTitle}
Description: ${description}
Proposed Outcome: ${proposedOutcome}

Provide:
1. Final outcome (YES/NO/MAYBE)
2. Is this accurate? (true/false)
3. Your confidence (0-100)
4. Evidence or sources
5. Your reasoning

Format as JSON: {"outcome": "YES|NO|MAYBE", "isAccurate": boolean, "confidence": number, "evidence": string, "reasoning": string}`,
    });

    return JSON.parse(text);
  } catch (error) {
    console.error("[v0] Resolution verification error:", error);
    return {
      outcome: "MAYBE",
      isAccurate: false,
      confidence: 0,
      evidence: "Verification failed",
      reasoning: "AI service unavailable",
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

export async function analyzeTradingPatterns(marketId: string, bets: any[]): Promise<{
  trend: string;
  volumeAnalysis: string;
  recommendation: string;
}> {
  try {
    const totalVolume = bets.reduce((sum: number, b: any) => sum + b.amount, 0);
    const avgBetSize = totalVolume / bets.length;
    const recentBets = bets.slice(-10);
    const recentVolume = recentBets.reduce((sum: number, b: any) => sum + b.amount, 0);

    const { text } = await generateText({
      model: "openai/gpt-5-mini",
      prompt: `Analyze these trading patterns for a prediction market:
Total Volume: $${totalVolume}
Average Bet Size: $${avgBetSize}
Recent Volume (last 10): $${recentVolume}
Total Bets: ${bets.length}

Provide trading analysis in JSON format:
{"trend": "increasing|decreasing|stable", "volumeAnalysis": "brief insight", "recommendation": "buy|sell|hold"}`,
    });

    return JSON.parse(text);
  } catch (error) {
    return {
      trend: "stable",
      volumeAnalysis: "Unable to analyze",
      recommendation: "hold",
    };
  }
}
