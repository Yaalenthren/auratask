import type { AuthSession } from "../types/auth";
import { wait } from "../utils/wait";

const SIMULATED_LATENCY_MS = 600;

// Demo account for the simulation ONLY. Real credentials must never be
// checked in client code, because anyone can read it in the browser.
export const DEMO_CREDENTIALS = {
  email: "demo@auratask.app",
  password: "demo1234",
} as const;

export async function login(
  email: string,
  password: string,
): Promise<AuthSession> {
  await wait(SIMULATED_LATENCY_MS);

  const isValid =
    email.trim().toLowerCase() === DEMO_CREDENTIALS.email &&
    password === DEMO_CREDENTIALS.password;

  // Same message for a wrong email or a wrong password: don't reveal which.
  if (!isValid) throw new Error("Incorrect email or password.");

  return {
    token: `demo-token-${crypto.randomUUID()}`,
    user: { name: "Demo User", email: DEMO_CREDENTIALS.email },
  };
}
