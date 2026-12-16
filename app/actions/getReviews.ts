import { getDemoReviews } from "@/lib/demoListings";
import { getSupabase } from "@/lib/supabase";
import { SafeReview } from "@/types";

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
      return getDemoReviews(listingId);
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
