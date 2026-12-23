import { NextResponse } from "next/server";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

interface IParams {
  listingId?: string;
}

export async function DELETE(
  request: Request,
  { params }: { params: IParams }
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { listingId } = params;

  if (!listingId || typeof listingId !== "string") {
    return NextResponse.json({ error: "Invalid listing ID" }, { status: 400 });
  }

  const supabase = getSupabase();

  const { data: existing, error: fetchError } = await supabase
    .from("listings")
    .select("id, userId")
    .eq("id", listingId)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!existing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  if (existing.userId !== currentUser.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Clean up dependent records that may reference listingId without ON DELETE CASCADE
  await supabase.from("reservations").delete().eq("listingId", listingId);
  await supabase.from("reviews").delete().eq("listingId", listingId);
  await supabase
    .from("messages")
    .update({ listingId: null })
    .eq("listingId", listingId);

  const { data: listing, error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .eq("userId", currentUser.id)
    .select("id");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true, id: listingId, listing });
}

export async function PATCH(
  request: Request,
  { params }: { params: IParams }
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { listingId } = params;

  if (!listingId || typeof listingId !== "string") {
    return NextResponse.json({ error: "Invalid Id" }, { status: 400 });
  }

  const parsed = await safeParseJson(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const body = parsed.data;
  const { title, description, price, roomCount, bathroomCount, guestCount } =
    body;

  if (!title?.trim() || !description?.trim() || !price || Number(price) < 1) {
    return NextResponse.json(
      { error: "Valid title, description, and price are required" },
      { status: 400 }
    );
  }

  const supabase = getSupabase();
  const { data: listing, error } = await supabase
    .from("listings")
    .update({
      title: title.trim(),
      description: description.trim(),
      price: parseInt(price, 10),
      roomCount: Number(roomCount) || 1,
      bathroomCount: Number(bathroomCount) || 1,
      guestCount: Number(guestCount) || 1,
    })
    .eq("id", listingId)
    .eq("userId", currentUser.id)
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  return NextResponse.json(listing);
}
