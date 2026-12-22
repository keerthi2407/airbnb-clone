import getCurrentUser from "@/app/actions/getCurrentUser";
import { createCancelChallenge } from "@/lib/cancelCaptcha";
import { NextResponse } from "next/server";

export async function GET() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const challenge = createCancelChallenge();
  return NextResponse.json(challenge);
}
