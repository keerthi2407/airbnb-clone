import getCurrentUser from "@/app/actions/getCurrentUser";
import { getDemoListingById } from "@/lib/demoListings";
import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";
import { differenceInCalendarDays } from "date-fns";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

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
  const { listingId, startDate, endDate, paymentMethod, guestCount } = body;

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

  const dayCount = Math.max(1, differenceInCalendarDays(end, start));

  if (typeof listingId === "string" && listingId.startsWith("demo-")) {
    const demoListing = getDemoListingById(listingId);
    if (!demoListing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    const baseTotal = dayCount * demoListing.price;
    const totalPrice = baseTotal + Math.round(baseTotal * 0.22);
    const newReservation = {
      id: `demo-res-${Date.now()}`,
      listingId,
      userId: currentUser.id,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      totalPrice,
      status: "Confirmed",
      paymentMethod: paymentMethod || "UPI / QR",
      createdAt: new Date().toISOString(),
    };

    let existing: any[] = [];
    try {
      const raw = cookies().get("euphoria_demo_trips")?.value;
      if (raw) existing = JSON.parse(raw);
      if (!Array.isArray(existing)) existing = [];
    } catch {
      existing = [];
    }

    const nextTrips = [newReservation, ...existing].slice(0, 10);
    const res = NextResponse.json(newReservation);
    res.cookies.set("euphoria_demo_trips", JSON.stringify(nextTrips), {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
    return res;
  }

  const supabase = getSupabase();

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select('id, price, "guestCount"')
    .eq("id", listingId)
    .maybeSingle();

  if (listingError) {
    return NextResponse.json({ error: listingError.message }, { status: 500 });
  }

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  if (
    typeof guestCount === "number" &&
    guestCount > 0 &&
    typeof listing.guestCount === "number" &&
    guestCount > listing.guestCount
  ) {
    return NextResponse.json(
      {
        error: `This property accommodates up to ${listing.guestCount} guests.`,
      },
      { status: 400 }
    );
  }

  // Half-open interval [start, end) allows same-day checkout and next-guest check-in,
  // while ignoring cancelled reservations.
  const { data: overlapping, error: overlapError } = await supabase
    .from("reservations")
    .select("id, status")
    .eq("listingId", listingId)
    .lt("startDate", end.toISOString())
    .gt("endDate", start.toISOString());

  if (overlapError) {
    return NextResponse.json({ error: overlapError.message }, { status: 500 });
  }

  const activeConflicts = (overlapping || []).filter(
    (r: any) => r.status !== "Cancelled"
  );

  if (activeConflicts.length > 0) {
    return NextResponse.json(
      { error: "Selected dates are already reserved" },
      { status: 409 }
    );
  }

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
