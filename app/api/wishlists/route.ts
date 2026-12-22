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
      .from("wishlists")
      .select("*")
      .eq("userId", currentUser.id)
      .order("createdAt", { ascending: false });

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
  const { name, listingIds } = body;

  if (!name?.trim()) {
    return NextResponse.json(
      { error: "Wishlist name is required" },
      { status: 400 }
    );
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("wishlists")
    .insert({
      userId: currentUser.id,
      name: name.trim(),
      listingIds: Array.isArray(listingIds) ? listingIds : [],
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = await safeParseJson(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const body = parsed.data;
  const { wishlistId, listingId } = body;

  if (!wishlistId || !listingId) {
    return NextResponse.json(
      { error: "Wishlist ID and Listing ID are required" },
      { status: 400 }
    );
  }

  const supabase = getSupabase();
  const { data: existing, error: fetchError } = await supabase
    .from("wishlists")
    .select("*")
    .eq("id", wishlistId)
    .eq("userId", currentUser.id)
    .maybeSingle();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Wishlist not found" }, { status: 404 });
  }

  const currentIds: string[] = existing.listingIds || [];
  const nextIds = currentIds.includes(listingId)
    ? currentIds.filter((id) => id !== listingId)
    : [...currentIds, listingId];

  const { data, error } = await supabase
    .from("wishlists")
    .update({ listingIds: nextIds })
    .eq("id", wishlistId)
    .eq("userId", currentUser.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const wishlistId = searchParams.get("wishlistId");

  if (!wishlistId) {
    return NextResponse.json(
      { error: "Wishlist ID is required" },
      { status: 400 }
    );
  }

  const supabase = getSupabase();
  const { error } = await supabase
    .from("wishlists")
    .delete()
    .eq("id", wishlistId)
    .eq("userId", currentUser.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
