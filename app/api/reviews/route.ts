import getCurrentUser from "@/app/actions/getCurrentUser";
import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const DEMO_REVIEWS_COOKIE = "euphoria_demo_reviews";

function readDemoReviews(): any[] {
  try {
    const raw = cookies().get(DEMO_REVIEWS_COOKIE)?.value;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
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
  const { listingId, rating, comment } = body;

  const numericRating = Number(rating);
  if (
    !listingId ||
    !comment?.trim() ||
    Number.isNaN(numericRating) ||
    numericRating < 1 ||
    numericRating > 5
  ) {
    return NextResponse.json(
      { error: "Listing, rating (1-5), and comment are required" },
      { status: 400 }
    );
  }

  if (typeof listingId === "string" && listingId.startsWith("demo-")) {
    const newReview = {
      id: `demo-rev-${Date.now()}`,
      listingId,
      userId: currentUser.id,
      rating: Math.round(numericRating),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
      user: {
        id: currentUser.id,
        name: currentUser.name || "Guest",
        image: currentUser.image || null,
      },
    };

    const existing = readDemoReviews();
    const next = [newReview, ...existing].slice(0, 10);
    const res = NextResponse.json(newReview);
    res.cookies.set(DEMO_REVIEWS_COOKIE, JSON.stringify(next), {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
    return res;
  }

  const supabase = getSupabase();
  const { data: review, error } = await supabase
    .from("reviews")
    .insert({
      listingId,
      userId: currentUser.id,
      rating: Math.round(numericRating),
      comment: comment.trim(),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(review);
}

export async function DELETE(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const reviewId = searchParams.get("reviewId");

  if (!reviewId) {
    return NextResponse.json({ error: "Review ID is required" }, { status: 400 });
  }

  if (reviewId.startsWith("demo-rev-")) {
    const existing = readDemoReviews();
    const filtered = existing.filter(
      (r) => !(r.id === reviewId && r.userId === currentUser.id)
    );
    const res = NextResponse.json({ deleted: true });
    res.cookies.set(DEMO_REVIEWS_COOKIE, JSON.stringify(filtered), {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
    return res;
  }

  const supabase = getSupabase();
  const { error } = await supabase
    .from("reviews")
    .delete()
    .eq("id", reviewId)
    .eq("userId", currentUser.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
