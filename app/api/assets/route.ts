import { list } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isAuthorized } from "@/app/auth";

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: "Dostop ni dovoljen." }, { status: 401 });
  }
  const result = await list({ limit: 1000 });
  return NextResponse.json({ blobs: result.blobs });
}
