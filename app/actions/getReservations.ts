import { getDemoListingById } from "@/lib/demoListings";
import { getSupabase } from "@/lib/supabase";
import { cookies } from "next/headers";

interface IParams {
  listingId?: string;
  userId?: string;
  authorId?: string;
}

export default async function getReservation(params: IParams) {
  const { listingId, userId, authorId } = params;

  const getCookieDemoReservations = () => {
    if (authorId) return [];
    try {
      const raw = cookies().get("euphoria_demo_trips")?.value;
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((r: any) => {
          if (listingId && r.listingId !== listingId) return false;
          if (userId && r.userId !== userId) return false;
          return true;
        })
        .map((r: any) => {
          const demoListing = getDemoListingById(r.listingId);
          if (!demoListing) return null;
          return {
            ...r,
            listing: demoListing,
          };
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  };

  const demoReservations = getCookieDemoReservations();

  try {
    if (listingId?.startsWith("demo-")) {
      return demoReservations;
    }

    const supabase = getSupabase();
    const selectClause = authorId
      ? "*, listing:listings!inner(*), user:users(id, name, email, image)"
      : "*, listing:listings(*)";

    let query = supabase
      .from("reservations")
      .select(selectClause)
      .order("createdAt", { ascending: false });

    if (listingId) {
      query = query.eq("listingId", listingId);
    }

    if (userId) {
      query = query.eq("userId", userId);
    }

    if (authorId) {
      query = query.eq("listing.userId", authorId);
    }

    const { data: reservations, error } = await query;

    if (error) {
      return demoReservations;
    }

    const safeReservations = (reservations || []).map((reservation: any) => ({
      ...reservation,
      createdAt: new Date(reservation.createdAt).toISOString(),
      startDate: new Date(reservation.startDate).toISOString(),
      endDate: new Date(reservation.endDate).toISOString(),
      guest: reservation.user
        ? {
            id: reservation.user.id,
            name: reservation.user.name ?? null,
            email: reservation.user.email ?? null,
            image: reservation.user.image ?? null,
          }
        : null,
      listing: {
        ...reservation.listing,
        createdAt: new Date(reservation.listing.createdAt).toISOString(),
      },
    }));

    return [...demoReservations, ...safeReservations];
  } catch {
    return demoReservations;
  }
}
