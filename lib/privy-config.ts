import { PrivyClient } from "@privy-io/server-auth";

export function getPrivyClient() {
  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;
  const appSecret = process.env.PRIVY_APP_SECRET;

  if (!appId || !appSecret) {
    throw new Error("Privy credentials missing");
  }

  return new PrivyClient({
    appId,
    appSecret,
  });
}

export async function getOrCreatePrivyUser(phoneNumber: string) {
  const privy = getPrivyClient();

  try {
    // Create a Privy user linked to phone
    const user = await privy.createUser({
      phone_number: phoneNumber,
    });

    return user;
  } catch (error) {
    console.error("[v0] Error creating Privy user:", error);
    throw error;
  }
}

export async function getPrivyWallet(userId: string) {
  const privy = getPrivyClient();

  try {
    const user = await privy.getUser(userId);
    const wallet = user.linked_accounts.find((acc: any) => acc.type === "wallet");
    return wallet;
  } catch (error) {
    console.error("[v0] Error getting wallet:", error);
    return null;
  }
}
