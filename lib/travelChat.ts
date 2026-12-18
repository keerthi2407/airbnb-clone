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
  const pool = exclude
    ? ASSISTANT_NAMES.filter((n) => n !== exclude)
    : [...ASSISTANT_NAMES];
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
  destinationText?: string;
  countryCodes: string[];
  amenities: string[];
  startDate?: string;
  endDate?: string;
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

export function extractTravelPreferences(
  messages: ChatMessage[]
): ExtractedPreferences {
  const userText = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join(" \n ");
  const latestText = messages[messages.length - 1]?.content || "";

  const wantsStaySuggestions =
    /\b(stay|stays|accommodation|hotel|villa|apartment|house|cabin|bungalow|studio|guesthouse|book|booking|property|properties|listing|listings|place|places|room|rooms|available|availability|recommend|suggest|find)\b/i.test(
      latestText
    ) ||
    /\b(stay|accommodation|villa|apartment|house|property|properties)\b/i.test(
      userText
    );

  // Guest count extraction (handles couples + children, or explicit guest counts)
  let guestCount: number | undefined;
  const couplesMatch = userText.match(/(\d+)\s+couples?/i);
  const childrenMatch = userText.match(/(\d+)\s+(?:children|kids?|child)/i);
  if (couplesMatch || childrenMatch) {
    const couples = couplesMatch ? parseInt(couplesMatch[1], 10) : 0;
    const children = childrenMatch ? parseInt(childrenMatch[1], 10) : 0;
    const total = couples * 2 + children;
    if (total > 0) guestCount = total;
  } else {
    const guestMatch = userText.match(
      /(?:for\s+)?(\d+)\s+(?:guests?|people|persons?|adults?|travelers?)/i
    );
    if (guestMatch) {
      guestCount = parseInt(guestMatch[1], 10);
    } else if (/\ba\s+couple\b|\bjust\s+(?:us\s+)?two\b/i.test(userText)) {
      guestCount = 2;
    }
  }

  // Max budget extraction
  let maxBudget: number | undefined;
  const budgetMatch = userText.match(
    /(?:under|below|max|maximum|budget(?:\s+is)?(?:\s+around)?|up\s+to|around)\s*\$?\s*(\d{2,5})/i
  );
  if (budgetMatch) {
    maxBudget = parseInt(budgetMatch[1], 10);
  } else {
    const dollarMatch = userText.match(/\$\s*(\d{2,5})\s*(?:\/\s*night|per\s+night)?/i);
    if (dollarMatch) {
      maxBudget = parseInt(dollarMatch[1], 10);
    }
  }

  // Amenities extraction
  const amenities: string[] = [];
  for (const { pattern, amenity } of AMENITY_KEYWORDS) {
    if (
      pattern.test(userText) &&
      (SUPPORTED_AMENITIES as readonly string[]).includes(amenity)
    ) {
      amenities.push(amenity);
    }
  }

  // Destination extraction (countries + "in/to <Place>")
  const countryCodes: string[] = [];
  const lowerUser = userText.toLowerCase();
  for (const country of countries) {
    const name = country.name.common.toLowerCase();
    if (name.length >= 4 && new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(lowerUser)) {
      countryCodes.push(country.cca2);
    }
  }

  let destinationText: string | undefined;
  const destMatch = userText.match(
    /\b(?:in|to|visit|visiting|near|around)\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)/
  );
  if (destMatch) {
    destinationText = destMatch[1].replace(/[,()%_*\\]/g, "").trim();
  }

  // ISO Date range extraction (YYYY-MM-DD)
  const isoDates = userText.match(/\b\d{4}-\d{2}-\d{2}\b/g);
  let startDate: string | undefined;
  let endDate: string | undefined;
  if (isoDates && isoDates.length >= 2) {
    const d1 = new Date(isoDates[0]);
    const d2 = new Date(isoDates[1]);
    if (!Number.isNaN(d1.getTime()) && !Number.isNaN(d2.getTime()) && d1 <= d2) {
      startDate = d1.toISOString();
      endDate = d2.toISOString();
    }
  }

  return {
    wantsStaySuggestions,
    guestCount,
    maxBudget,
    destinationText,
    countryCodes: Array.from(new Set(countryCodes)),
    amenities,
    startDate,
    endDate,
  };
}

async function findMatchingListings(prefs: ExtractedPreferences): Promise<{
  listings: ChatListingCard[];
  checkedAvailability: boolean;
}> {
  try {
    const supabase = getSupabase();
    let query = supabase
      .from("listings")
      .select(
        'id, title, "imageSrc", city, "locationValue", category, "propertyType", price, "guestCount", "roomCount", "bathroomCount", amenities, rating'
      )
      .order("createdAt", { ascending: false })
      .limit(12);

    if (prefs.guestCount !== undefined) {
      query = query.gte("guestCount", prefs.guestCount);
    }

    if (prefs.maxBudget !== undefined) {
      query = query.lte("price", prefs.maxBudget);
    }

    if (prefs.amenities.length > 0) {
      query = query.contains("amenities", prefs.amenities);
    }

    if (prefs.countryCodes.length > 0 && prefs.destinationText) {
      query = query.or(
        `city.ilike.%${prefs.destinationText}%,locationValue.in.(${prefs.countryCodes.join(
          ","
        )})`
      );
    } else if (prefs.countryCodes.length > 0) {
      query = query.in("locationValue", prefs.countryCodes);
    } else if (prefs.destinationText) {
      query = query.ilike("city", `%${prefs.destinationText}%`);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return { listings: [], checkedAvailability: Boolean(prefs.startDate && prefs.endDate) };
    }

    let candidateRows = data as any[];
    let checkedAvailability = false;

    if (prefs.startDate && prefs.endDate) {
      checkedAvailability = true;
      const candidateIds = candidateRows.map((r) => r.id);
      const { data: conflicts } = await supabase
        .from("reservations")
        .select('"listingId", status')
        .in("listingId", candidateIds)
        .lte("startDate", prefs.endDate)
        .gte("endDate", prefs.startDate);

      const blockedIds = new Set(
        (conflicts || [])
          .filter((c: any) => c.status !== "Cancelled")
          .map((c: any) => c.listingId)
      );
      candidateRows = candidateRows.filter((r) => !blockedIds.has(r.id));
    }

    const listings: ChatListingCard[] = candidateRows.slice(0, 4).map((row) => ({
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
    }));

    return { listings, checkedAvailability };
  } catch {
    return { listings: [], checkedAvailability: false };
  }
}

export async function generateTravelChatReply(
  messages: ChatMessage[],
  assistantName: AssistantName
): Promise<{
  reply: string;
  source: "gemini";
  listings: ChatListingCard[];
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
  const { listings: matchedListings, checkedAvailability } =
    await findMatchingListings(prefs);

  const systemInstruction = [
    `You are ${assistantName}, a warm, knowledgeable AI travel assistant at Euphoria.`,
    "Be natural, conversational, and concise.",
    "CONVERSATION RULES:",
    "- Use the full conversation history so follow-up answers build on what was already discussed.",
    "- Do NOT repeat advice or details you already stated in earlier turns.",
    "- Do NOT repeatedly mention Findora unless the user asks how to filter/search or no database matches exist.",
    "- Ask 1–2 natural follow-up questions when key details (destination, dates, budget, or group layout) are missing.",
    "- When planning for groups (couples, children, families), tailor bedroom/layout advice specifically to their group.",
    "DATABASE & AVAILABILITY RULES (STRICT):",
    "- Only recommend or mention specific Euphoria properties if they appear in `matchedListings` below.",
    "- NEVER invent property names, prices, ratings, amenities, or availability.",
    "- If `checkedAvailability` is false, do NOT claim specific dates are available—invite the user to share dates (YYYY-MM-DD) or check the listing page.",
    "- If `matchedListings` is empty and the user asked for specific stays, honestly explain that no matching Euphoria properties were found for those criteria.",
    "",
    `extractedPreferences: ${JSON.stringify({
      guestCount: prefs.guestCount ?? null,
      maxBudget: prefs.maxBudget ?? null,
      destination: prefs.destinationText ?? (prefs.countryCodes.length ? prefs.countryCodes : null),
      amenities: prefs.amenities,
      datesProvided: Boolean(prefs.startDate && prefs.endDate),
    })}`,
    `checkedAvailability: ${checkedAvailability}`,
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
          temperature: 0.7,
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
      listings: prefs.wantsStaySuggestions ? matchedListings : [],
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
