import getCurrentUser from "@/app/actions/getCurrentUser";
import { getSupabase } from "@/lib/supabase";
import { differenceInCalendarDays } from "date-fns";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { listingId, startDate, endDate, paymentMethod } = body;

  if (!listingId || !startDate || !endDate) {
    return NextResponse.json(
      { error: "Missing required reservation fields" },
      { status: 400 }
    );
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
  }

  const supabase = getSupabase();

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("id, price")
    .eq("id", listingId)
    .maybeSingle();

  if (listingError) {
    return NextResponse.json({ error: listingError.message }, { status: 500 });
  }

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  const { data: overlapping, error: overlapError } = await supabase
    .from("reservations")
    .select("id")
    .eq("listingId", listingId)
    .lte("startDate", end.toISOString())
    .gte("endDate", start.toISOString())
    .limit(1);

  if (overlapError) {
    return NextResponse.json({ error: overlapError.message }, { status: 500 });
  }

  if (overlapping && overlapping.length > 0) {
    return NextResponse.json(
      { error: "Selected dates are already reserved" },
      { status: 409 }
    );
  }

  const dayCount = Math.max(1, differenceInCalendarDays(end, start));
  const baseTotal = dayCount * listing.price;
  const totalPrice = baseTotal + Math.round(baseTotal * 0.22);

  const { data: reservation, error } = await supabase
    .from("reservations")
    .insert({
      listingId,
      userId: currentUser.id,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      totalPrice,
      status: "Confirmed",
      paymentMethod: paymentMethod || "Card",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(reservation);
}
