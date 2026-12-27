import { getDemoReviews } from "@/lib/demoListings";
import { getSupabase } from "@/lib/supabase";
import { SafeReview } from "@/types";
import { cookies } from "next/headers";

interface IParams {
  listingId?: string;
}

export default async function getReviews(
  params: IParams
): Promise<SafeReview[]> {
  try {
    const { listingId } = params;
    if (!listingId) {
      return [];
    }

    if (listingId.startsWith("demo-")) {
      let cookieReviews: SafeReview[] = [];
      try {
        const raw = cookies().get("euphoria_demo_reviews")?.value;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            cookieReviews = parsed.filter(
              (r: any) => r && r.listingId === listingId
            );
          }
        }
      } catch {
        cookieReviews = [];
      }
      return [...cookieReviews, ...getDemoReviews(listingId)];
    }

    const supabase = getSupabase();
    const { data: reviews, error } = await supabase
      .from("reviews")
      .select("*, user:users(id, name, image)")
      .eq("listingId", listingId)
      .order("createdAt", { ascending: false });

    if (error || !reviews) {
      return [];
    }

    return reviews.map((review: any) => ({
      id: review.id,
      userId: review.userId,
      listingId: review.listingId,
      rating: review.rating,
      comment: review.comment,
      createdAt: new Date(review.createdAt).toISOString(),
      user: {
        id: review.user?.id || review.userId,
        name: review.user?.name || "Guest",
        image: review.user?.image || null,
      },
    }));
  } catch {
    return [];
  }
}
