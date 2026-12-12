import getCurrentUser from "@/app/actions/getCurrentUser";
import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.error();
  }

  const body = await request.json();
  const { listingId, startDate, endDate, totalPrice } = body;

  if (!listingId || !startDate || !endDate || !totalPrice) {
    return NextResponse.error();
  }

  const supabase = getSupabase();
  const { data: reservation, error } = await supabase
    .from("reservations")
    .insert({
      listingId,
      userId: currentUser.id,
      startDate,
      endDate,
      totalPrice,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(reservation);
}
