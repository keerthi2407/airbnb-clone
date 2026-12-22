import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  DemoTripReservation,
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
    let demoReservations: DemoTripReservation[] = [];
    try {
      const raw = cookies().get("euphoria_demo_trips")?.value;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) demoReservations = parsed;
      }
    } catch {
      demoReservations = [];
    }

    const result = await generateTravelChatReply(
      validation.messages,
      validation.assistantName,
      demoReservations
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
