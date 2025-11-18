import fetch from "node-fetch";

const WHATSAPP_API_URL = "https://graph.instagram.com/v18.0/me/messages";
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || "truthbase_verify";
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

interface WhatsAppMessage {
  messaging_product: string;
  to: string;
  type: string;
  text?: { body: string };
  interactive?: any;
}

interface BetRequest {
  userId: string;
  phoneNumber: string;
  marketId: string;
  prediction: string;
  amount: number;
}

export async function sendWhatsAppMessage(to: string, message: string) {
  if (!ACCESS_TOKEN || !PHONE_NUMBER_ID) {
    console.error("[v0] WhatsApp credentials missing");
    return false;
  }

  try {
    const response = await fetch(WHATSAPP_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: message },
      }),
    });

    return response.ok;
  } catch (error) {
    console.error("[v0] Error sending WhatsApp message:", error);
    return false;
  }
}

export async function parseWhatsAppMessage(body: any): Promise<BetRequest | null> {
  try {
    const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message) return null;

    const from = message.from;
    const text = message.text?.body || "";

    // Parse commands: "bet market_id YES 10" or "bet market_id NO 5"
    const betMatch = text.match(/^bet\s+(\w+)\s+(YES|NO|MAYBE)\s+(\d+(?:\.\d{2})?)/i);
    if (betMatch) {
      return {
        userId: from,
        phoneNumber: from,
        marketId: betMatch[1],
        prediction: betMatch[2].toUpperCase(),
        amount: parseFloat(betMatch[3]),
      };
    }

    return null;
  } catch (error) {
    console.error("[v0] Error parsing WhatsApp message:", error);
    return null;
  }
}

export function getVerifyToken(): string {
  return VERIFY_TOKEN;
}
