import { NextResponse } from "next/server";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { invalidateListingsCache } from "@/app/actions/getListings";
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
  const { data: deleted, error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .eq("userId", currentUser.id)
    .select("*");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!deleted || deleted.length === 0) {
    return NextResponse.json(
      { error: "Property not found or you do not have permission to delete it." },
      { status: 404 }
    );
  }

  invalidateListingsCache();
  return NextResponse.json(deleted[0]);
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

  invalidateListingsCache();
  return NextResponse.json(listing);
}
