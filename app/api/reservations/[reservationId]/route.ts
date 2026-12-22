import getCurrentUser from "@/app/actions/getCurrentUser";
import { verifyCancelChallenge } from "@/lib/cancelCaptcha";
import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

interface IParams {
  reservationId?: string;
}

const CANCELLATION_FEE_RATE = 0.1;

function computeCancellationAmounts(totalPrice: number) {
  const safeTotal = Math.max(0, Number(totalPrice) || 0);
  const cancellationFee = Math.round(safeTotal * CANCELLATION_FEE_RATE);
  const refundAmount = Math.max(0, safeTotal - cancellationFee);
  return {
    totalPrice: safeTotal,
    cancellationFee,
    refundAmount,
  };
}

export async function DELETE(
  request: Request,
  { params }: { params: IParams }
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { reservationId } = params;

  if (!reservationId || typeof reservationId !== "string") {
    return NextResponse.json({ error: "Invalid reservation ID" }, { status: 400 });
  }

  const parsed = await safeParseJson(request);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: "CAPTCHA verification is required to cancel a reservation." },
      { status: 400 }
    );
  }

  const { challengeToken, captchaInput } = parsed.data || {};
  if (!verifyCancelChallenge(challengeToken, captchaInput)) {
    return NextResponse.json(
      { error: "Invalid or expired CAPTCHA code. Please try again." },
      { status: 400 }
    );
  }

  if (reservationId.startsWith("demo-res-")) {
    let existing: any[] = [];
    try {
      const raw = cookies().get("euphoria_demo_trips")?.value;
      if (raw) existing = JSON.parse(raw);
      if (!Array.isArray(existing)) existing = [];
    } catch {
      existing = [];
    }

    const target = existing.find((r) => r.id === reservationId);
    if (!target) {
      return NextResponse.json(
        { error: "Reservation not found" },
        { status: 404 }
      );
    }

    const amounts = computeCancellationAmounts(target.totalPrice);
    const filtered = existing.filter((r) => r.id !== reservationId);
    const res = NextResponse.json({ deleted: true, ...amounts });
    res.cookies.set("euphoria_demo_trips", JSON.stringify(filtered), {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
    return res;
  }

  const supabase = getSupabase();
  const { data: existing, error: fetchError } = await supabase
    .from("reservations")
    .select("id, userId, totalPrice, listing:listings(userId)")
    .eq("id", reservationId)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!existing) {
    return NextResponse.json(
      { error: "Reservation not found" },
      { status: 404 }
    );
  }

  const listingOwnerId = (existing as any).listing?.userId;
  if (
    existing.userId !== currentUser.id &&
    listingOwnerId !== currentUser.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const amounts = computeCancellationAmounts((existing as any).totalPrice);

  const { error: deleteError } = await supabase
    .from("reservations")
    .delete()
    .eq("id", reservationId);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true, ...amounts });
}
