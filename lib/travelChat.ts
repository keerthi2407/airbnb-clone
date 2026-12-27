import { DEMO_LISTINGS } from "@/lib/demoListings";
import { getSupabase } from "@/lib/supabase";
import {
  ASSISTANT_NAMES,
  AssistantName,
  ChatListingCard,
  SUPPORTED_AMENITIES,
} from "@/types";
import axios from "axios";
import countries from "world-countries";

export { ASSISTANT_NAMES };
export type { AssistantName, ChatListingCard };

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatValidationResult {
  ok: true;
  messages: ChatMessage[];
  assistantName: AssistantName;
}

export interface ChatValidationError {
  ok: false;
  error: string;
}

export interface ChatSearchContext {
  startDate?: string;
  endDate?: string;
  guestCount?: number;
  canInstantBook?: boolean;
}

export class TravelChatError extends Error {
  status: number;
  constructor(message: string, status = 503) {
    super(message);
    this.name = "TravelChatError";
    this.status = status;
  }
}

const MAX_MESSAGES = 12;
const MAX_USER_MESSAGE_LENGTH = 1000;
const MAX_ASSISTANT_MESSAGE_LENGTH = 4000;
const GEMINI_TIMEOUT_MS = 30000;

export function pickRandomAssistantName(exclude?: AssistantName): AssistantName {
  const filtered = exclude
    ? ASSISTANT_NAMES.filter((n) => n !== exclude)
    : [...ASSISTANT_NAMES];
  const pool = filtered.length > 0 ? filtered : [...ASSISTANT_NAMES];
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

export function validateChatInput(
  body: unknown
): ChatValidationResult | ChatValidationError {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const rawMessages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return { ok: false, error: "At least one chat message is required." };
  }

  const rawName = (body as { assistantName?: unknown }).assistantName;
  const assistantName: AssistantName =
    typeof rawName === "string" &&
      (ASSISTANT_NAMES as readonly string[]).includes(rawName)
      ? (rawName as AssistantName)
      : ASSISTANT_NAMES[0];

  const normalized: ChatMessage[] = [];
  for (const item of rawMessages.slice(-MAX_MESSAGES)) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Invalid message format." };
    }
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;

    if (role !== "user" && role !== "assistant") {
      return { ok: false, error: "Invalid message role." };
    }
    if (typeof content !== "string" || content.trim().length === 0) {
      return { ok: false, error: "Message content cannot be empty." };
    }
    const maxLen =
      role === "user" ? MAX_USER_MESSAGE_LENGTH : MAX_ASSISTANT_MESSAGE_LENGTH;
    if (content.trim().length > maxLen) {
      return {
        ok: false,
        error: `Message must be ${maxLen} characters or fewer.`,
      };
    }

    normalized.push({ role, content: content.trim() });
  }

  const last = normalized[normalized.length - 1];
  if (last.role !== "user") {
    return { ok: false, error: "The latest message must be from the user." };
  }

  return { ok: true, messages: normalized, assistantName };
}

function getCountryLabel(code: string): string {
  const found = countries.find((c) => c.cca2 === code);
  return found ? found.name.common : code;
}

interface ExtractedPreferences {
  wantsStaySuggestions: boolean;
  guestCount?: number;
  maxBudget?: number;
  minBudget?: number;
  destinationText?: string;
  countryCodes: string[];
  amenities: string[];
  startDate?: string;
  endDate?: string;
  dateError?: string;
}

const AMENITY_KEYWORDS: Array<{ pattern: RegExp; amenity: string }> = [
  { pattern: /\b(wi-?fi|internet)\b/i, amenity: "Wi-Fi" },
  { pattern: /\b(swimming\s*pool|pool)\b/i, amenity: "Swimming Pool" },
  { pattern: /\b(parking|garage)\b/i, amenity: "Parking" },
  { pattern: /\b(kitchen|cook)\b/i, amenity: "Kitchen" },
  { pattern: /\b(air\s*conditioning|a\/c|ac)\b/i, amenity: "Air Conditioning" },
  { pattern: /\b(workspace|desk|remote\s*work)\b/i, amenity: "Workspace" },
  { pattern: /\b(tv|television)\b/i, amenity: "TV" },
  { pattern: /\b(washer|laundry)\b/i, amenity: "Washer" },
];

const MONTHS: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

function makeUtcDate(year: number, monthIndex: number, day: number): Date | null {
  const d = new Date(Date.UTC(year, monthIndex, day));
  if (
    Number.isNaN(d.getTime()) ||
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== monthIndex ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return d;
}

function inferYear(monthIndex: number, day: number, explicitYear?: number): number {
  if (explicitYear) return explicitYear;
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const candidate = makeUtcDate(currentYear, monthIndex, day);
  if (!candidate) return currentYear;
  const todayUtc = makeUtcDate(
    currentYear,
    now.getUTCMonth(),
    now.getUTCDate()
  )!;
  // If that month/day already passed more than 2 days ago this year, assume next year
  if (candidate.getTime() < todayUtc.getTime() - 2 * 86400000) {
    return currentYear + 1;
  }
  return currentYear;
}

function extractDateRangeFromText(text: string): {
  startDate?: string;
  endDate?: string;
  dateError?: string;
} {
  const today = new Date();
  const todayUtc = makeUtcDate(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  )!;

  const validatePair = (start: Date | null, end: Date | null) => {
    if (!start || !end) {
      return { dateError: "I couldn't recognize those calendar dates." };
    }
    if (end.getTime() < start.getTime()) {
      return {
        dateError: "Check-out date must be after the check-in date.",
      };
    }
    if (start.getTime() < todayUtc.getTime() - 86400000) {
      return {
        dateError: "Check-in date appears to be in the past.",
      };
    }
    const finalEnd =
      end.getTime() === start.getTime()
        ? new Date(start.getTime() + 86400000)
        : end;
    return {
      startDate: start.toISOString(),
      endDate: finalEnd.toISOString(),
    };
  };

  // 1. ISO dates: YYYY-MM-DD
  const isoMatches = text.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g);
  if (isoMatches && isoMatches.length >= 2) {
    const parseIso = (s: string) => {
      const [y, m, d] = s.split("-").map(Number);
      return makeUtcDate(y, m - 1, d);
    };
    return validatePair(parseIso(isoMatches[0]), parseIso(isoMatches[1]));
  }

  // 2. DD/MM/YYYY or DD-MM-YYYY
  const dmyMatches = Array.from(
    text.matchAll(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/g)
  );
  if (dmyMatches.length >= 2) {
    const d1 = makeUtcDate(
      Number(dmyMatches[0][3]),
      Number(dmyMatches[0][2]) - 1,
      Number(dmyMatches[0][1])
    );
    const d2 = makeUtcDate(
      Number(dmyMatches[1][3]),
      Number(dmyMatches[1][2]) - 1,
      Number(dmyMatches[1][1])
    );
    return validatePair(d1, d2);
  }

  // 3. Same-month compact range: "Dec 25-28, 2026" or "25-28 Dec 2026"
  const compactMonthFirst = text.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?\s*(?:-|to|–|—)\s*(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?\b/i
  );
  if (compactMonthFirst) {
    const m = MONTHS[compactMonthFirst[1].toLowerCase()];
    const day1 = Number(compactMonthFirst[2]);
    const day2 = Number(compactMonthFirst[3]);
    const y = inferYear(m, day1, compactMonthFirst[4] ? Number(compactMonthFirst[4]) : undefined);
    return validatePair(makeUtcDate(y, m, day1), makeUtcDate(y, m, day2));
  }

  // 4. Natural month-day or day-month occurrences: "Dec 25 to Dec 28" / "25 Dec 2026 to 28 Dec 2026"
  const monthTokenRegex =
    /\b(?:(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:,?\s*(\d{4}))?|(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?)\b/gi;
  const naturalMatches = Array.from(text.matchAll(monthTokenRegex));
  if (naturalMatches.length >= 2) {
    const parseNatural = (m: RegExpMatchArray) => {
      if (m[1] && m[2]) {
        const monthIdx = MONTHS[m[2].toLowerCase()];
        const day = Number(m[1]);
        const year = inferYear(monthIdx, day, m[3] ? Number(m[3]) : undefined);
        return makeUtcDate(year, monthIdx, day);
      }
      if (m[4] && m[5]) {
        const monthIdx = MONTHS[m[4].toLowerCase()];
        const day = Number(m[5]);
        const year = inferYear(monthIdx, day, m[6] ? Number(m[6]) : undefined);
        return makeUtcDate(year, monthIdx, day);
      }
      return null;
    };
    return validatePair(
      parseNatural(naturalMatches[0]),
      parseNatural(naturalMatches[1])
    );
  }

  // 5. Relative: "tomorrow for 3 nights" or "today for 2 nights"
  const relMatch = text.match(
    /\b(today|tomorrow)\b.*?\bfor\s+(\d{1,2})\s+(?:nights?|days?)\b/i
  );
  if (relMatch) {
    const offset = relMatch[1].toLowerCase() === "tomorrow" ? 1 : 0;
    const nights = Math.max(1, Number(relMatch[2]));
    const start = new Date(todayUtc.getTime() + offset * 86400000);
    const end = new Date(start.getTime() + nights * 86400000);
    return {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    };
  }

  return {};
}

const KNOWN_DESTINATIONS = [
  "Goa",
  "Jaipur",
  "Manali",
  "Udaipur",
  "Rishikesh",
  "Varanasi",
  "Munnar",
  "Coorg",
  "Shimla",
  "Darjeeling",
  "Alleppey",
  "Kochi",
  "Ooty",
  "Kodaikanal",
  "Lonavala",
  "Mussoorie",
  "Nainital",
  "Ladakh",
  "Leh",
  "Srinagar",
  "Amritsar",
  "Haridwar",
  "Tirupati",
  "Shirdi",
  "Puri",
  "Dwarka",
  "Rameswaram",
  "Kashi",
  "Ayodhya",
  "Kedarnath",
  "Badrinath",
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pondicherry",
  "Puducherry",
  "Andaman",
  "Bali",
  "Phuket",
  "Dubai",
  "Paris",
  "London",
  "Tokyo",
  "Bangkok",
  "Singapore",
  "Maldives",
  "Switzerland",
  "Santorini",
];

const STOP_DESTINATION_WORDS = new Set([
  "jan",
  "january",
  "feb",
  "february",
  "mar",
  "march",
  "apr",
  "april",
  "may",
  "jun",
  "june",
  "jul",
  "july",
  "aug",
  "august",
  "sep",
  "sept",
  "september",
  "oct",
  "october",
  "nov",
  "november",
  "dec",
  "december",
  "guests",
  "guest",
  "people",
  "nights",
  "night",
  "days",
  "day",
  "today",
  "tomorrow",
  "budget",
  "under",
  "below",
  "euphoria",
  "findora",
]);

function extractDestinationFromText(text: string): {
  destinationText?: string;
  countryCodes: string[];
} {
  const countryCodes: string[] = [];
  const lower = text.toLowerCase();

  for (const country of countries) {
    const name = country.name.common.toLowerCase();
    if (
      name.length >= 4 &&
      new RegExp(
        `\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
        "i"
      ).test(lower)
    ) {
      countryCodes.push(country.cca2);
    }
  }

  let destinationText: string | undefined;

  // Check known destination names first (case-insensitive)
  for (const place of KNOWN_DESTINATIONS) {
    if (new RegExp(`\\b${place}\\b`, "i").test(text)) {
      destinationText = place;
      break;
    }
  }

  // Fallback to prepositions like "in <place>", "to <place>" (case-insensitive)
  if (!destinationText) {
    const destMatch = text.match(
      /\b(?:in|to|visit|visiting|near|around|at)\s+([a-zA-Z]{3,}(?:\s+[a-zA-Z]{3,})?)/i
    );
    if (destMatch) {
      const candidate = destMatch[1]
        .replace(/\b(from|for|under|below|with|on|between|this|next)\b.*$/i, "")
        .replace(/[,()%_*\\]/g, "")
        .trim();
      if (
        candidate.length >= 3 &&
        !STOP_DESTINATION_WORDS.has(candidate.toLowerCase())
      ) {
        destinationText = candidate;
      }
    }
  }

  return {
    destinationText,
    countryCodes: Array.from(new Set(countryCodes)),
  };
}

export function extractTravelPreferences(
  messages: ChatMessage[]
): ExtractedPreferences {
  const userMessages = messages.filter((m) => m.role === "user");
  const userText = userMessages.map((m) => m.content).join(" \n ");
  const latestText = messages[messages.length - 1]?.content || "";

  const wantsStaySuggestions =
    /\b(stay|stays|accommodation|hotel|villa|apartment|house|cabin|bungalow|studio|guesthouse|book|booking|property|properties|listing|listings|place|places|room|rooms|available|availability|recommend|suggest|find|check|dates?|check-?in|check-?out)\b/i.test(
      latestText
    ) ||
    /\b(stay|accommodation|villa|apartment|house|property|properties|available|availability)\b/i.test(
      userText
    );

  // Guest count extraction: scan from latest message backward so updated counts win
  let guestCount: number | undefined;
  for (let i = userMessages.length - 1; i >= 0; i--) {
    const msgText = userMessages[i].content;
    const couplesMatch = msgText.match(/(\d+)\s+couples?/i);
    const childrenMatch = msgText.match(/(\d+)\s+(?:children|kids?|child)/i);
    if (couplesMatch || childrenMatch) {
      const couples = couplesMatch ? parseInt(couplesMatch[1], 10) : 0;
      const children = childrenMatch ? parseInt(childrenMatch[1], 10) : 0;
      const total = couples * 2 + children;
      if (total > 0) {
        guestCount = total;
        break;
      }
    }
    const guestMatch = msgText.match(
      /(?:for\s+)?(\d+)\s+(?:guests?|people|persons?|adults?|travelers?|members?)/i
    );
    if (guestMatch) {
      guestCount = parseInt(guestMatch[1], 10);
      break;
    }
    if (/\ba\s+couple\b|\bjust\s+(?:us\s+)?two\b/i.test(msgText)) {
      guestCount = 2;
      break;
    }
  }

  // Max budget extraction (supports ₹, Rs, INR, $, and commas)
  let maxBudget: number | undefined;
  for (let i = userMessages.length - 1; i >= 0; i--) {
    const msgText = userMessages[i].content.replace(/,/g, "");
    const budgetMatch = msgText.match(
      /(?:under|below|max|maximum|budget(?:\s+is)?(?:\s+around)?|up\s+to|within|less\s+than)\s*(?:₹|rs\.?|inr|\$)?\s*(\d{3,6})/i
    );
    if (budgetMatch) {
      maxBudget = parseInt(budgetMatch[1], 10);
      break;
    }
    const currencyMatch = msgText.match(
      /(?:₹|rs\.?|inr|\$)\s*(\d{3,6})\s*(?:\/\s*night|per\s+night)?/i
    );
    if (currencyMatch) {
      maxBudget = parseInt(currencyMatch[1], 10);
      break;
    }
  }

  // Amenities extraction across user conversation
  const amenities: string[] = [];
  for (const { pattern, amenity } of AMENITY_KEYWORDS) {
    if (
      pattern.test(userText) &&
      (SUPPORTED_AMENITIES as readonly string[]).includes(amenity)
    ) {
      amenities.push(amenity);
    }
  }

  // Destination extraction: scan from latest message backward
  let destinationText: string | undefined;
  let countryCodes: string[] = [];
  for (let i = userMessages.length - 1; i >= 0; i--) {
    const found = extractDestinationFromText(userMessages[i].content);
    if (found.destinationText || found.countryCodes.length > 0) {
      destinationText = found.destinationText;
      countryCodes = found.countryCodes;
      break;
    }
  }

  // Date range extraction: scan from latest message backward
  let startDate: string | undefined;
  let endDate: string | undefined;
  let dateError: string | undefined;
  for (let i = userMessages.length - 1; i >= 0; i--) {
    const foundDates = extractDateRangeFromText(userMessages[i].content);
    if (foundDates.startDate && foundDates.endDate) {
      startDate = foundDates.startDate;
      endDate = foundDates.endDate;
      break;
    }
    if (foundDates.dateError && i === userMessages.length - 1) {
      dateError = foundDates.dateError;
      break;
    }
  }

  return {
    wantsStaySuggestions,
    guestCount,
    maxBudget,
    destinationText,
    countryCodes,
    amenities,
    startDate,
    endDate,
    dateError,
  };
}

interface AvailabilityResult {
  listings: ChatListingCard[];
  checkedAvailability: boolean;
  matchType: "exact" | "relaxed_filters" | "popular_available" | "none";
  upcomingBookedByListing: Record<string, Array<{ startDate: string; endDate: string }>>;
  diagnostic: {
    databaseReachable: boolean;
    catalogSource: "supabase" | "demo_catalog";
    totalMatchingBeforeDates: number;
    blockedByReservationsCount: number;
    destinationHasListingsWithoutCapacityOrBudget: boolean;
    alternativeCities: string[];
  };
}

export interface DemoTripReservation {
  listingId: string;
  startDate: string;
  endDate: string;
  status?: string;
}

export async function findMatchingListings(
  prefs: ExtractedPreferences,
  demoReservations: DemoTripReservation[] = []
): Promise<AvailabilityResult> {
  const emptyDiagnostic = {
    databaseReachable: false,
    catalogSource: "demo_catalog" as const,
    totalMatchingBeforeDates: 0,
    blockedByReservationsCount: 0,
    destinationHasListingsWithoutCapacityOrBudget: false,
    alternativeCities: [],
  };

  try {
    const supabase = getSupabase();

    // Check whether Supabase `listings` table has any rows at all
    const { count: dbListingsCount, error: countError } = await supabase
      .from("listings")
      .select("id", { count: "exact", head: true });

    const useSupabaseListings = !countError && (dbListingsCount ?? 0) > 0;
    const catalogSource = useSupabaseListings ? "supabase" : "demo_catalog";

    const queryListings = async (opts: {
      useDest: boolean;
      useGuest: boolean;
      useBudget: boolean;
      useAmenities: boolean;
    }): Promise<any[]> => {
      if (useSupabaseListings) {
        let query = supabase
          .from("listings")
          .select(
            'id, title, "imageSrc", city, "locationValue", category, "propertyType", price, "guestCount", "roomCount", "bathroomCount", amenities, rating'
          )
          .order("rating", { ascending: false, nullsFirst: false })
          .order("createdAt", { ascending: false })
          .limit(24);

        if (opts.useGuest && prefs.guestCount !== undefined) {
          query = query.gte("guestCount", prefs.guestCount);
        }
        if (opts.useBudget && prefs.maxBudget !== undefined) {
          query = query.lte("price", prefs.maxBudget);
        }
        if (opts.useAmenities && prefs.amenities.length > 0) {
          query = query.contains("amenities", prefs.amenities);
        }
        if (opts.useDest) {
          if (prefs.countryCodes.length > 0 && prefs.destinationText) {
            query = query.or(
              `city.ilike.%${prefs.destinationText}%,title.ilike.%${prefs.destinationText}%,locationValue.in.(${prefs.countryCodes.join(
                ","
              )})`
            );
          } else if (prefs.countryCodes.length > 0) {
            query = query.in("locationValue", prefs.countryCodes);
          } else if (prefs.destinationText) {
            query = query.or(
              `city.ilike.%${prefs.destinationText}%,title.ilike.%${prefs.destinationText}%`
            );
          }
        }

        const { data, error } = await query;
        if (error) return [];
        return (data || []) as any[];
      }

      const destLower = (prefs.destinationText || "").toLowerCase();
      return DEMO_LISTINGS.filter((item) => {
        if (
          opts.useGuest &&
          prefs.guestCount !== undefined &&
          item.guestCount < prefs.guestCount
        ) {
          return false;
        }
        if (
          opts.useBudget &&
          prefs.maxBudget !== undefined &&
          item.price > prefs.maxBudget
        ) {
          return false;
        }
        if (opts.useAmenities && prefs.amenities.length > 0) {
          const itemAmenities = Array.isArray(item.amenities)
            ? item.amenities
            : [];
          if (!prefs.amenities.every((a) => itemAmenities.includes(a))) {
            return false;
          }
        }
        if (opts.useDest) {
          if (prefs.countryCodes.length > 0 && destLower) {
            const matchesCity =
              (item.city || "").toLowerCase().includes(destLower) ||
              item.title.toLowerCase().includes(destLower);
            const matchesCountry = prefs.countryCodes.includes(
              item.locationValue
            );
            if (!matchesCity && !matchesCountry) return false;
          } else if (prefs.countryCodes.length > 0) {
            if (!prefs.countryCodes.includes(item.locationValue)) return false;
          } else if (destLower) {
            const matchesCity =
              (item.city || "").toLowerCase().includes(destLower) ||
              item.title.toLowerCase().includes(destLower) ||
              (item.description || "").toLowerCase().includes(destLower);
            if (!matchesCity) return false;
          }
        }
        return true;
      }).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    };

    const filterByDates = async (rows: any[]) => {
      if (!prefs.startDate || !prefs.endDate || rows.length === 0) {
        return { rows, blockedCount: 0 };
      }
      const ids = rows.map((r) => r.id);
      const { data: conflicts } = await supabase
        .from("reservations")
        .select('"listingId", status')
        .in("listingId", ids)
        .lt("startDate", prefs.endDate)
        .gt("endDate", prefs.startDate);

      const blockedIds = new Set(
        (conflicts || [])
          .filter((c: any) => c.status !== "Cancelled")
          .map((c: any) => c.listingId)
      );

      const reqStartMs = new Date(prefs.startDate).getTime();
      const reqEndMs = new Date(prefs.endDate).getTime();
      for (const dr of demoReservations) {
        if (!dr || dr.status === "Cancelled") continue;
        const rStart = new Date(dr.startDate).getTime();
        const rEnd = new Date(dr.endDate).getTime();
        if (rStart < reqEndMs && rEnd > reqStartMs) {
          blockedIds.add(dr.listingId);
        }
      }

      const available = rows.filter((r) => !blockedIds.has(r.id));
      return { rows: available, blockedCount: rows.length - available.length };
    };

    let candidateRows = await queryListings({
      useDest: true,
      useGuest: true,
      useBudget: true,
      useAmenities: true,
    });
    const totalMatchingBeforeDates = candidateRows.length;
    const checkedAvailability = Boolean(prefs.startDate && prefs.endDate);
    let blockedByReservationsCount = 0;
    let matchType: AvailabilityResult["matchType"] = "exact";

    if (checkedAvailability) {
      const filtered = await filterByDates(candidateRows);
      candidateRows = filtered.rows;
      blockedByReservationsCount = filtered.blockedCount;
    }

    // If no exact match (and not solely because all exact matches were booked),
    // relax budget/amenities or fall back to popular available Euphoria stays.
    if (candidateRows.length === 0 && blockedByReservationsCount === 0) {
      const relaxed = await queryListings({
        useDest: true,
        useGuest: true,
        useBudget: false,
        useAmenities: false,
      });
      const relaxedFiltered = checkedAvailability
        ? (await filterByDates(relaxed)).rows
        : relaxed;

      if (relaxedFiltered.length > 0) {
        candidateRows = relaxedFiltered;
        matchType = "relaxed_filters";
      } else {
        const popular = await queryListings({
          useDest: false,
          useGuest: true,
          useBudget: false,
          useAmenities: false,
        });
        const popularFiltered = checkedAvailability
          ? (await filterByDates(popular)).rows
          : popular;

        if (popularFiltered.length > 0) {
          candidateRows = popularFiltered;
          matchType = "popular_available";
        } else {
          matchType = "none";
        }
      }
    } else if (candidateRows.length === 0) {
      matchType = "none";
    }

    let destinationHasListingsWithoutCapacityOrBudget = false;
    let alternativeCities: string[] = [];

    if (matchType !== "exact") {
      if (useSupabaseListings) {
        if (prefs.destinationText || prefs.countryCodes.length > 0) {
          let destCheck = supabase.from("listings").select("id").limit(1);
          if (prefs.destinationText) {
            destCheck = destCheck.or(
              `city.ilike.%${prefs.destinationText}%,title.ilike.%${prefs.destinationText}%`
            );
          } else {
            destCheck = destCheck.in("locationValue", prefs.countryCodes);
          }
          const { data: destRows } = await destCheck;
          destinationHasListingsWithoutCapacityOrBudget = Boolean(
            destRows && destRows.length > 0
          );
        }

        const { data: sampleCities } = await supabase
          .from("listings")
          .select("city")
          .not("city", "is", null)
          .limit(15);

        alternativeCities = Array.from(
          new Set(
            (sampleCities || [])
              .map((r: any) => r.city)
              .filter(
                (c: any) =>
                  typeof c === "string" &&
                  c.trim().length > 0 &&
                  c.toLowerCase() !== (prefs.destinationText || "").toLowerCase()
              )
          )
        ).slice(0, 5);
      } else {
        const destLower = (prefs.destinationText || "").toLowerCase();
        destinationHasListingsWithoutCapacityOrBudget = DEMO_LISTINGS.some(
          (item) =>
            (destLower &&
              ((item.city || "").toLowerCase().includes(destLower) ||
                item.title.toLowerCase().includes(destLower))) ||
            (prefs.countryCodes.length > 0 &&
              prefs.countryCodes.includes(item.locationValue))
        );
        alternativeCities = Array.from(
          new Set(
            DEMO_LISTINGS.map((r) => r.city).filter(
              (c): c is string =>
                typeof c === "string" &&
                c.trim().length > 0 &&
                c.toLowerCase() !== destLower
            )
          )
        ).slice(0, 5);
      }
    }

    const topRows = candidateRows.slice(0, 4);
    const topIds = topRows.map((r) => r.id);
    const upcomingBookedByListing: Record<
      string,
      Array<{ startDate: string; endDate: string }>
    > = {};

    if (topIds.length > 0 && !checkedAvailability) {
      const todayIso = new Date().toISOString();
      const { data: upcoming } = await supabase
        .from("reservations")
        .select('"listingId", "startDate", "endDate", status')
        .in("listingId", topIds)
        .gte("endDate", todayIso);

      for (const row of upcoming || []) {
        if ((row as any).status === "Cancelled") continue;
        const lid = (row as any).listingId;
        if (!upcomingBookedByListing[lid]) upcomingBookedByListing[lid] = [];
        upcomingBookedByListing[lid].push({
          startDate: new Date((row as any).startDate).toISOString().slice(0, 10),
          endDate: new Date((row as any).endDate).toISOString().slice(0, 10),
        });
      }

      for (const dr of demoReservations) {
        if (!dr || dr.status === "Cancelled" || !topIds.includes(dr.listingId)) {
          continue;
        }
        if (dr.endDate >= todayIso) {
          if (!upcomingBookedByListing[dr.listingId]) {
            upcomingBookedByListing[dr.listingId] = [];
          }
          upcomingBookedByListing[dr.listingId].push({
            startDate: new Date(dr.startDate).toISOString().slice(0, 10),
            endDate: new Date(dr.endDate).toISOString().slice(0, 10),
          });
        }
      }
    }

    const listings: ChatListingCard[] = topRows.map((row) => {
      const hasBookings =
        (upcomingBookedByListing[row.id]?.length ?? 0) > 0;
      return {
        id: row.id,
        title: row.title,
        imageSrc: row.imageSrc,
        city: row.city ?? null,
        country: getCountryLabel(row.locationValue),
        category: row.category,
        propertyType: row.propertyType ?? null,
        price: row.price,
        guestCount: row.guestCount,
        roomCount: row.roomCount,
        bathroomCount: row.bathroomCount,
        amenities: Array.isArray(row.amenities) ? row.amenities : [],
        rating:
          row.rating !== null && row.rating !== undefined
            ? Number(row.rating)
            : null,
        availabilityStatus: checkedAvailability
          ? "available"
          : hasBookings
          ? "dates_needed"
          : "available",
      };
    });

    return {
      listings,
      checkedAvailability,
      matchType,
      upcomingBookedByListing,
      diagnostic: {
        databaseReachable: true,
        catalogSource,
        totalMatchingBeforeDates,
        blockedByReservationsCount,
        destinationHasListingsWithoutCapacityOrBudget,
        alternativeCities,
      },
    };
  } catch {
    return {
      listings: [],
      checkedAvailability: false,
      matchType: "none",
      upcomingBookedByListing: {},
      diagnostic: emptyDiagnostic,
    };
  }
}

export async function generateTravelChatReply(
  messages: ChatMessage[],
  assistantName: AssistantName,
  demoReservations: DemoTripReservation[] = []
): Promise<{
  reply: string;
  source: "gemini";
  listings: ChatListingCard[];
  searchContext: ChatSearchContext;
}> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new TravelChatError(
      "AI assistant is not configured on the server. Please set GEMINI_API_KEY.",
      503
    );
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const prefs = extractTravelPreferences(messages);
  const {
    listings: matchedListings,
    checkedAvailability,
    matchType,
    upcomingBookedByListing,
    diagnostic,
  } = await findMatchingListings(prefs, demoReservations);

  const missingInfo: string[] = [];
  if (!prefs.destinationText && prefs.countryCodes.length === 0) {
    missingInfo.push("destination");
  }
  if (!prefs.startDate || !prefs.endDate) {
    missingInfo.push("dates");
  }

  const systemInstruction = [
    `You are ${assistantName}, Euphoria's AI travel assistant with LIVE access to Euphoria's Supabase property and reservation database.`,
    "Be natural, conversational, warm, and concise.",
    "BOOKING & CHECKOUT RULES (CRITICAL — NEVER VIOLATE):",
    "- You CANNOT finalize, lock in, or confirm a reservation directly inside chat.",
    "- NEVER say 'your reservation is all set', 'booking is locked in', 'confirmed under your email', or anything implying a booking was completed in chat.",
    "- NEVER ask for the user's email, phone number, or payment details in chat.",
    "- To book a stay, ALWAYS direct the user to click the 'Book Now' button on the property card below (when dates are selected) or 'View Property' to pick dates and complete Confirm & Pay. Only after Confirm & Pay succeeds will the reservation be created and appear in My Trips.",
    "CONVERSATION RULES:",
    "- Use the full conversation history so follow-up answers build on what was already discussed.",
    "- NEVER say you cannot check live availability or cannot access the calendar. You ARE connected to the live Supabase availability results provided below.",
    "- If `dateError` is present, politely explain the date issue and ask the user for valid check-in and check-out dates.",
    "- If the user asks about stays/availability and `missingInfo` includes `destination` or `dates`, naturally ask for the missing information (e.g., destination city or check-in/check-out dates) instead of guessing.",
    "- When planning for groups (couples, children, families), tailor bedroom/layout advice specifically to their group.",
    "DATABASE & AVAILABILITY RULES (STRICT):",
    "- All prices are in Indian Rupees (₹ INR) per night.",
    "- ONLY recommend or mention specific Euphoria properties that appear in `matchedListings` below.",
    "- NEVER invent property names, prices, ratings, amenities, or availability.",
    "- When `matchedListings` is non-empty, ALWAYS recommend those exact properties with their real titles, locations, ₹ prices, and date availability (`checkedAvailability` or `upcomingBookedByListing` — if a listing has no entries in `upcomingBookedByListing`, state that it is open across upcoming dates!).",
    "- If `matchType` is `relaxed_filters` or `popular_available`, briefly mention you broadened the search to show the closest available Euphoria properties in `matchedListings`.",
    "- NEVER say there are no properties in the system when `matchedListings` is non-empty.",
    "- When `matchedListings` is empty (`matchType` is `none`), clearly explain why based on `diagnostic`: if `blockedByReservationsCount > 0`, explain that matching stays exist but are already reserved for those dates and suggest trying alternative dates or `alternativeCities`; otherwise suggest `alternativeCities`.",
    "",
    `extractedPreferences: ${JSON.stringify({
      guestCount: prefs.guestCount ?? null,
      maxBudget: prefs.maxBudget ?? null,
      destination:
        prefs.destinationText ??
        (prefs.countryCodes.length ? prefs.countryCodes : null),
      amenities: prefs.amenities,
      startDate: prefs.startDate ? prefs.startDate.slice(0, 10) : null,
      endDate: prefs.endDate ? prefs.endDate.slice(0, 10) : null,
      dateError: prefs.dateError ?? null,
    })}`,
    `missingInfo: ${JSON.stringify(missingInfo)}`,
    `checkedAvailability: ${checkedAvailability}`,
    `matchType: ${matchType}`,
    `upcomingBookedByListing: ${JSON.stringify(upcomingBookedByListing)}`,
    `diagnostic: ${JSON.stringify(diagnostic)}`,
    `matchedListings: ${JSON.stringify(matchedListings)}`,
  ].join("\n");

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 2048,
        },
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: GEMINI_TIMEOUT_MS,
      }
    );

    const payload = response.data;
    const parts = payload?.candidates?.[0]?.content?.parts;
    const text = Array.isArray(parts)
      ? parts
        .map((p: any) => (typeof p?.text === "string" ? p.text : ""))
        .join("")
        .trim()
      : "";

    if (!text) {
      throw new TravelChatError(
        "The AI travel assistant returned an empty response. Please try again.",
        503
      );
    }

    return {
      reply: text,
      source: "gemini",
      listings:
        prefs.wantsStaySuggestions && !prefs.dateError ? matchedListings : [],
      searchContext: {
        startDate: prefs.startDate,
        endDate: prefs.endDate,
        guestCount: prefs.guestCount,
        canInstantBook: Boolean(
          prefs.startDate && prefs.endDate && matchedListings.length > 0
        ),
      },
    };
  } catch (err: any) {
    if (err instanceof TravelChatError) {
      throw err;
    }
    if (err?.code === "ECONNABORTED" || err?.name === "AbortError") {
      throw new TravelChatError(
        "The AI travel assistant timed out. Please try again.",
        504
      );
    }
    if (err?.response) {
      const apiReason =
        err.response?.data?.error?.message ||
        `AI service returned HTTP ${err.response.status}.`;
      throw new TravelChatError(
        `Unable to reach the AI travel assistant right now (${apiReason})`,
        503
      );
    }
    throw new TravelChatError(
      "Unable to connect to the AI travel assistant right now. Please try again.",
      503
    );
  }
}
