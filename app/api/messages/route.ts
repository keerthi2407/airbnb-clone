import getCurrentUser from "@/app/actions/getCurrentUser";
import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("messages")
      .select(
        "*, sender:users!messages_senderId_fkey(id, name, image), receiver:users!messages_receiverId_fkey(id, name, image)"
      )
      .or(`senderId.eq.${currentUser.id},receiverId.eq.${currentUser.id}`)
      .order("createdAt", { ascending: true });

    if (error) {
      return NextResponse.json([]);
    }

    return NextResponse.json(data || []);
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = await safeParseJson(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const body = parsed.data;
  const { receiverId, listingId, content } = body;

  if (!receiverId || !content?.trim()) {
    return NextResponse.json(
      { error: "Receiver and message content are required" },
      { status: 400 }
    );
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("messages")
    .insert({
      senderId: currentUser.id,
      receiverId,
      listingId: listingId || null,
      content: content.trim(),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
