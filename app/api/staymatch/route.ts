import { NextResponse } from "next/server";
import { DEMO_LISTINGS } from "@/lib/demoListings";
import { getSupabase } from "@/lib/supabase";
import {
  CountryMatchResult,
  calculateStayMatchScore,
  generateAIExplanations,
  resolveMatchingCountries,
  sanitizeFilterText,
  toStayMatchResult,
  validateStayMatchInput,
} from "@/lib/stayMatch";
import { Listing } from "@/types";

export async function POST(request: Request) {
  let body: unknown;
  try {
    const rawText = request.body
      ? await new Response(request.body).text()
      : "";
    body = rawText ? JSON.parse(rawText) : {};
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const validation = validateStayMatchInput(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const prefs = validation.data;

  try {
    const supabase = getSupabase();
    let query = supabase
      .from("listings")
      .select(
        'id, title, description, "imageSrc", "createdAt", category, "propertyType", "roomCount", "bathroomCount", "guestCount", "locationValue", city, amenities, rating, price'
      )
      .order("createdAt", { ascending: false });

    let countryMatch: CountryMatchResult | undefined = undefined;
    if (prefs.destination) {
      const safeDest = sanitizeFilterText(prefs.destination);
      countryMatch = resolveMatchingCountries(prefs.destination);

      if (countryMatch.allCodes.length > 0 && safeDest) {
        query = query.or(
          `city.ilike.%${safeDest}%,locationValue.in.(${countryMatch.allCodes.join(
            ","
          )})`
        );
      } else if (safeDest) {
        query = query.ilike("city", `%${safeDest}%`);
      } else if (countryMatch.allCodes.length > 0) {
        query = query.in("locationValue", countryMatch.allCodes);
      }
    }

    if (prefs.minBudget !== undefined) {
      query = query.gte("price", prefs.minBudget);
    }

    if (prefs.maxBudget !== undefined) {
      query = query.lte("price", prefs.maxBudget);
    }

    if (prefs.guestCount !== undefined) {
      query = query.gte("guestCount", prefs.guestCount);
    }

    if (prefs.propertyType) {
      query = query.ilike("propertyType", prefs.propertyType);
    }

    if (prefs.category) {
      query = query.ilike("category", prefs.category);
    }

    if (prefs.amenities.length > 0) {
      query = query.contains("amenities", prefs.amenities);
    }

    const { data, error } = await query;

    let listings: Listing[] = [];
    if (!error && data && data.length > 0) {
      listings = data as Listing[];
    } else {
      listings = (DEMO_LISTINGS as unknown as Listing[]).filter((item) => {
        if (prefs.destination) {
          const dest = prefs.destination.toLowerCase();
          const matchCountry =
            countryMatch?.allCodes.includes(item.locationValue) ?? false;
          const matchTitle = item.title.toLowerCase().includes(dest);
          const matchDesc = item.description.toLowerCase().includes(dest);
          if (!matchCountry && !matchTitle && !matchDesc) return false;
        }
        if (prefs.minBudget !== undefined && item.price < prefs.minBudget) {
          return false;
        }
        if (prefs.maxBudget !== undefined && item.price > prefs.maxBudget) {
          return false;
        }
        if (
          prefs.guestCount !== undefined &&
          item.guestCount < prefs.guestCount
        ) {
          return false;
        }
        if (
          prefs.category &&
          item.category.toLowerCase() !== prefs.category.toLowerCase()
        ) {
          return false;
        }
        return true;
      });
    }

    if (listings.length === 0) {
      return NextResponse.json({ results: [] });
    }

    const scored = listings
      .map((listing) => ({
        listing,
        matchScore: calculateStayMatchScore(listing, prefs, countryMatch),
      }))
      .sort((a, b) => {
        if (b.matchScore !== a.matchScore) {
          return b.matchScore - a.matchScore;
        }
        const ratingA = a.listing.rating ?? -1;
        const ratingB = b.listing.rating ?? -1;
        if (ratingB !== ratingA) {
          return ratingB - ratingA;
        }
        return (
          new Date(b.listing.createdAt).getTime() -
          new Date(a.listing.createdAt).getTime()
        );
      });

    const explanations = await generateAIExplanations(
      scored.map((s) => s.listing),
      prefs
    );

    const results = scored.map(({ listing, matchScore }) => {
      const exp = explanations.get(listing.id);
      return toStayMatchResult(
        listing,
        matchScore,
        exp?.text || "",
        exp?.source || "rule-based"
      );
    });

    return NextResponse.json({ results });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to find matching stays." },
      { status: 500 }
    );
  }
}
