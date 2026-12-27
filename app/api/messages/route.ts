import getCurrentUser from "@/app/actions/getCurrentUser";
import { getDemoListingById } from "@/lib/demoListings";
import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

async function attachListings(
  supabase: ReturnType<typeof getSupabase>,
  messages: any[]
) {
  const uniqueIds = Array.from(
    new Set(
      messages
        .map((m) => m.listingId)
        .filter((id): id is string => typeof id === "string" && id.length > 0)
    )
  );

  const listingMap = new Map<string, any>();

  const dbIds = uniqueIds.filter((id) => !id.startsWith("demo-"));
  const demoIds = uniqueIds.filter((id) => id.startsWith("demo-"));

  for (const id of demoIds) {
    const demo = getDemoListingById(id);
    if (demo) {
      listingMap.set(id, {
        id: demo.id,
        title: demo.title,
        imageSrc: demo.imageSrc,
        price: demo.price,
        city: demo.city ?? null,
        locationValue: demo.locationValue,
        userId: demo.userId,
      });
    }
  }

  if (dbIds.length > 0) {
    const { data: listings } = await supabase
      .from("listings")
      .select('id, title, "imageSrc", price, city, "locationValue", "userId"')
      .in("id", dbIds);

    for (const row of listings || []) {
      listingMap.set(row.id, row);
    }
  }

  return messages.map((m) => ({
    ...m,
    listing: m.listingId ? listingMap.get(m.listingId) ?? null : null,
  }));
}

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
        "*, sender:users!messages_senderId_fkey(id, name, email, image), receiver:users!messages_receiverId_fkey(id, name, email, image)"
      )
      .or(`senderId.eq.${currentUser.id},receiverId.eq.${currentUser.id}`)
      .order("createdAt", { ascending: true });

    if (error) {
      return NextResponse.json([]);
    }

    const enriched = await attachListings(supabase, data || []);
    return NextResponse.json(enriched);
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
    .select(
      "*, sender:users!messages_senderId_fkey(id, name, email, image), receiver:users!messages_receiverId_fkey(id, name, email, image)"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const [enriched] = await attachListings(supabase, [data]);
  return NextResponse.json(enriched);
}
