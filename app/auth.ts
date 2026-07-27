import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE_NAME = "mitrocare-access";

function secret() {
  return process.env.UPLOAD_PASSWORD ?? "";
}

export function accessToken() {
  return createHmac("sha256", secret()).update("mitrocare-assets-v1").digest("hex");
}

export async function isAuthorized() {
  if (!secret()) return false;
  const value = (await cookies()).get(COOKIE_NAME)?.value ?? "";
  const expected = accessToken();
  if (value.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}

export function passwordMatches(value: string) {
  const expected = secret();
  if (!expected) return false;
  const valueHash = createHmac("sha256", "mitrocare-password-check").update(value).digest();
  const expectedHash = createHmac("sha256", "mitrocare-password-check").update(expected).digest();
  return timingSafeEqual(valueHash, expectedHash);
}
