import axios from "axios";
import countries from "world-countries";
import {
  Listing,
  SUPPORTED_AMENITIES,
  SUPPORTED_PROPERTY_TYPES,
  StayMatchRequest,
  StayMatchResult,
} from "@/types";

export interface NormalizedStayMatchInput {
  destination?: string;
  minBudget?: number;
  maxBudget?: number;
  guestCount?: number;
  propertyType?: string;
  category?: string;
  amenities: string[];
}

export type ValidationResult =
  | { ok: true; data: NormalizedStayMatchInput }
  | { ok: false; error: string };

const MAX_GEMINI_LISTINGS = 6;
const GEMINI_TIMEOUT_MS = 30000;

function parseOptionalNumber(
  value: unknown,
  fieldName: string
): { ok: true; value?: number } | { ok: false; error: string } {
  if (value === undefined || value === null || value === "") {
    return { ok: true, value: undefined };
  }
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return {
      ok: false,
      error: `${fieldName} must be a non-negative number.`,
    };
  }
  return { ok: true, value: num };
}

export function validateStayMatchInput(body: unknown): ValidationResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const raw = body as StayMatchRequest;

  let destination: string | undefined;
  if (raw.destination !== undefined && raw.destination !== null) {
    if (typeof raw.destination !== "string") {
      return { ok: false, error: "Destination must be a string." };
    }
    const trimmed = raw.destination.trim();
    if (trimmed.length > 100) {
      return {
        ok: false,
        error: "Destination must be 100 characters or fewer.",
      };
    }
    if (trimmed.length > 0) {
      destination = trimmed;
    }
  }

  const minParsed = parseOptionalNumber(raw.minBudget, "Minimum budget");
  if (!minParsed.ok) return minParsed;

  const maxParsed = parseOptionalNumber(raw.maxBudget, "Maximum budget");
  if (!maxParsed.ok) return maxParsed;

  if (
    minParsed.value !== undefined &&
    maxParsed.value !== undefined &&
    minParsed.value > maxParsed.value
  ) {
    return {
      ok: false,
      error: "Minimum budget cannot exceed maximum budget.",
    };
  }

  let guestCount: number | undefined;
  if (
    raw.guestCount !== undefined &&
    raw.guestCount !== null &&
    (raw.guestCount as unknown) !== ""
  ) {
    const parsedGuests =
      typeof raw.guestCount === "number"
        ? raw.guestCount
        : Number(raw.guestCount);
    if (
      !Number.isInteger(parsedGuests) ||
      parsedGuests < 1 ||
      parsedGuests > 50
    ) {
      return {
        ok: false,
        error: "Guest count must be an integer between 1 and 50.",
      };
    }
    guestCount = parsedGuests;
  }

  let propertyType: string | undefined;
  if (raw.propertyType !== undefined && raw.propertyType !== null) {
    if (typeof raw.propertyType !== "string") {
      return { ok: false, error: "Property type must be a string." };
    }
    const trimmedType = raw.propertyType.trim();
    if (trimmedType.length > 0) {
      const matched = SUPPORTED_PROPERTY_TYPES.find(
        (t) => t.toLowerCase() === trimmedType.toLowerCase()
      );
      if (!matched) {
        return {
          ok: false,
          error: `Unsupported property type: ${trimmedType}.`,
        };
      }
      propertyType = matched;
    }
  }

  const amenities: string[] = [];
  if (raw.amenities !== undefined && raw.amenities !== null) {
    if (!Array.isArray(raw.amenities)) {
      return { ok: false, error: "Amenities must be an array of strings." };
    }
    const seen = new Set<string>();
    for (const item of raw.amenities) {
      if (typeof item !== "string") {
        return { ok: false, error: "Each amenity must be a string." };
      }
      const trimmedAmenity = item.trim();
      if (!trimmedAmenity) continue;
      const matchedAmenity = SUPPORTED_AMENITIES.find(
        (a) => a.toLowerCase() === trimmedAmenity.toLowerCase()
      );
      if (!matchedAmenity) {
        return {
          ok: false,
          error: `Unsupported amenity: ${trimmedAmenity}.`,
        };
      }
      if (!seen.has(matchedAmenity)) {
        seen.add(matchedAmenity);
        amenities.push(matchedAmenity);
      }
    }
  }

  let category: string | undefined;
  if (raw.category !== undefined && raw.category !== null) {
    if (typeof raw.category !== "string") {
      return { ok: false, error: "Category must be a string." };
    }
    const trimmedCat = raw.category.trim();
    if (trimmedCat.length > 0 && trimmedCat.toLowerCase() !== "all") {
      category = trimmedCat;
    }
  }

  return {
    ok: true,
    data: {
      destination,
      minBudget: minParsed.value,
      maxBudget: maxParsed.value,
      guestCount,
      propertyType,
      category,
      amenities,
    },
  };
}

/**
 * Sanitizes a free-text destination string for safe use inside PostgREST `.or()` filters.
 */
export function sanitizeFilterText(input: string): string {
  return input.replace(/[,()%_*\\]/g, " ").replace(/\s+/g, " ").trim();
}

export interface CountryMatchResult {
  exactCodes: string[];
  regionOrPartialCodes: string[];
  allCodes: string[];
}

export function resolveMatchingCountries(
  destination: string
): CountryMatchResult {
  const normalized = destination.trim().toLowerCase();
  const exactCodes: string[] = [];
  const regionOrPartialCodes: string[] = [];

  for (const country of countries) {
    const code = country.cca2.toLowerCase();
    const name = country.name.common.toLowerCase();
    const region = country.region.toLowerCase();

    if (code === normalized || name === normalized) {
      exactCodes.push(country.cca2);
    } else if (name.includes(normalized) || region === normalized) {
      regionOrPartialCodes.push(country.cca2);
    }
  }

  return {
    exactCodes,
    regionOrPartialCodes,
    allCodes: Array.from(new Set([...exactCodes, ...regionOrPartialCodes])),
  };
}

/**
 * Deterministic StayMatch Scoring Formula (0 - 100 points):
 *
 * 1. Budget Fit (max 30 pts):
 *    - Both minBudget & maxBudget: 30 * (1 - |price - midpoint| / max(halfRange, 1)), clamped [10, 30].
 *    - Only maxBudget: 30 * (1 - price / (maxBudget * 1.5)), clamped [15, 30].
 *    - Only minBudget or no budget: 25 pts.
 *
 * 2. Guest Capacity Fit (max 20 pts):
 *    - guestCount provided: max(8, 20 - max(0, listing.guestCount - guestCount - 1) * 2).
 *    - Omitted: 18 pts.
 *
 * 3. Destination Match (max 20 pts):
 *    - destination provided: 20 pts for exact city or exact country match, 15 pts for partial city/region match.
 *    - Omitted: 16 pts.
 *
 * 4. Property Type Match (max 15 pts):
 *    - propertyType provided: 15 pts (mandatory DB filter ensures exact match).
 *    - Omitted: 15 pts if listing.propertyType is set, 10 pts if null.
 *
 * 5. Amenities Match (max 15 pts):
 *    - amenities selected: 15 pts (mandatory DB `.contains()` filter ensures all selected amenities are present).
 *    - Omitted: min(15, 7 + listingAmenities.length * 2) pts.
 */
export function calculateStayMatchScore(
  listing: Listing,
  prefs: NormalizedStayMatchInput,
  countryMatch?: CountryMatchResult
): number {
  // 1. Budget Fit (30)
  let budgetScore = 25;
  if (prefs.minBudget !== undefined && prefs.maxBudget !== undefined) {
    const midpoint = (prefs.minBudget + prefs.maxBudget) / 2;
    const halfRange = Math.max((prefs.maxBudget - prefs.minBudget) / 2, 1);
    const rawBudget =
      30 * (1 - Math.abs(listing.price - midpoint) / halfRange);
    budgetScore = Math.max(10, Math.min(30, rawBudget));
  } else if (prefs.maxBudget !== undefined) {
    const denom = Math.max(prefs.maxBudget * 1.5, 1);
    const rawBudget = 30 * (1 - listing.price / denom);
    budgetScore = Math.max(15, Math.min(30, rawBudget));
  }

  // 2. Guest Capacity Fit (20)
  let guestScore = 18;
  if (prefs.guestCount !== undefined) {
    const extra = Math.max(0, listing.guestCount - prefs.guestCount - 1);
    guestScore = Math.max(8, 20 - extra * 2);
  }

  // 3. Destination Match (20)
  let destinationScore = 16;
  if (prefs.destination) {
    const destLower = prefs.destination.toLowerCase();
    const cityLower = (listing.city || "").trim().toLowerCase();
    const isExactCity = cityLower !== "" && cityLower === destLower;
    const isExactCountry =
      countryMatch?.exactCodes.includes(listing.locationValue) ?? false;

    destinationScore = isExactCity || isExactCountry ? 20 : 15;
  }

  // 4. Property Type Match (15)
  let propertyTypeScore = 15;
  if (!prefs.propertyType && !listing.propertyType) {
    propertyTypeScore = 10;
  }

  // 5. Amenities Match (15)
  const listingAmenities = Array.isArray(listing.amenities)
    ? listing.amenities
    : [];
  const amenitiesScore =
    prefs.amenities.length > 0
      ? 15
      : Math.min(15, 7 + listingAmenities.length * 2);

  const total =
    budgetScore +
    guestScore +
    destinationScore +
    propertyTypeScore +
    amenitiesScore;

  return Math.max(0, Math.min(100, Math.round(total)));
}

function getCountryLabel(locationValue: string): string {
  const found = countries.find((c) => c.cca2 === locationValue);
  return found ? found.name.common : locationValue;
}

export function buildRuleBasedExplanation(
  listing: Listing,
  prefs: NormalizedStayMatchInput
): string {
  const parts: string[] = [];
  const countryName = getCountryLabel(listing.locationValue);
  const locationText = listing.city
    ? `${listing.city}, ${countryName}`
    : countryName;

  if (listing.propertyType) {
    parts.push(
      `This ${listing.propertyType.toLowerCase()} in ${locationText} is $${listing.price}/night`
    );
  } else {
    parts.push(`Located in ${locationText} at $${listing.price}/night`);
  }

  parts.push(
    `accommodates up to ${listing.guestCount} ${
      listing.guestCount === 1 ? "guest" : "guests"
    }`
  );

  const listingAmenities = Array.isArray(listing.amenities)
    ? listing.amenities
    : [];
  if (prefs.amenities.length > 0) {
    parts.push(`includes ${prefs.amenities.join(", ")}`);
  } else if (listingAmenities.length > 0) {
    parts.push(`offers ${listingAmenities.slice(0, 3).join(", ")}`);
  }

  if (listing.rating !== null && listing.rating !== undefined) {
    parts.push(`rated ${Number(listing.rating).toFixed(1)}/5`);
  }

  return `${parts.join(", ")}.`;
}

export async function generateAIExplanations(
  listings: Listing[],
  prefs: NormalizedStayMatchInput
): Promise<Map<string, { text: string; source: "ai" | "rule-based" }>> {
  const result = new Map<
    string,
    { text: string; source: "ai" | "rule-based" }
  >();

  for (const listing of listings) {
    result.set(listing.id, {
      text: buildRuleBasedExplanation(listing, prefs),
      source: "rule-based",
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || listings.length === 0) {
    return result;
  }

  const topListings = listings.slice(0, MAX_GEMINI_LISTINGS).map((l) => ({
    id: l.id,
    title: l.title,
    city: l.city || null,
    country: getCountryLabel(l.locationValue),
    pricePerNight: l.price,
    guestCount: l.guestCount,
    propertyType: l.propertyType || null,
    category: l.category,
    amenities: Array.isArray(l.amenities) ? l.amenities : [],
    rating: l.rating ?? null,
  }));

  const prompt = [
    "You are writing concise, friendly StayMatch recommendation explanations for a property booking site.",
    "STRICT RULES:",
    "- Use ONLY the exact factual fields provided in `listings`.",
    "- NEVER invent prices, ratings, amenities, locations, or availability.",
    "- Write 1 to 2 short sentences per listing explaining why it fits `userPreferences`.",
    "- Return ONLY a valid JSON object mapping each listing `id` to its explanation string.",
    "",
    JSON.stringify({
      userPreferences: prefs,
      listings: topListings,
    }),
  ].join("\n");

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json",
        },
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: GEMINI_TIMEOUT_MS,
      }
    );

    const payload = response.data;
    const rawText: string | undefined =
      payload?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return result;
    }

    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return result;
    }

    for (const listing of topListings) {
      const explanation = parsed[listing.id];
      if (typeof explanation === "string" && explanation.trim().length > 0) {
        result.set(listing.id, {
          text: explanation.trim(),
          source: "ai",
        });
      }
    }
  } catch {
    // Automatic fallback to rule-based explanations already populated in `result`.
  }

  return result;
}

export function toStayMatchResult(
  listing: Listing,
  matchScore: number,
  explanation: string,
  explanationSource: "ai" | "rule-based"
): StayMatchResult {
  return {
    id: listing.id,
    title: listing.title,
    description: listing.description,
    imageSrc: listing.imageSrc,
    createdAt: new Date(listing.createdAt).toISOString(),
    category: listing.category,
    propertyType: listing.propertyType ?? null,
    roomCount: listing.roomCount,
    bathroomCount: listing.bathroomCount,
    guestCount: listing.guestCount,
    locationValue: listing.locationValue,
    city: listing.city ?? null,
    amenities: Array.isArray(listing.amenities) ? listing.amenities : [],
    rating:
      listing.rating !== null && listing.rating !== undefined
        ? Number(listing.rating)
        : null,
    price: listing.price,
    matchScore,
    explanation,
    explanationSource,
  };
}
