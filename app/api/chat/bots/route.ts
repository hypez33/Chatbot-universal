import { NextResponse } from "next/server";
import { getActiveBots } from "@/lib/chat/bots";

export async function GET() {
  const bots = await getActiveBots();
  return NextResponse.json({ bots });
}
