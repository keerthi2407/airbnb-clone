import { NextResponse } from "next/server";
import {
  TravelChatError,
  generateTravelChatReply,
  validateChatInput,
} from "@/lib/travelChat";

export async function POST(request: Request) {
  let body: unknown;
  try {
    const rawText = request.body
      ? await new Response(request.body).text()
      : "";
    body = rawText ? JSON.parse(rawText) : {};
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const validation = validateChatInput(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const result = await generateTravelChatReply(
      validation.messages,
      validation.assistantName
    );
    return NextResponse.json(result);
  } catch (error: any) {
    if (error instanceof TravelChatError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { error: error?.message || "Failed to generate travel response." },
      { status: 500 }
    );
  }
}
