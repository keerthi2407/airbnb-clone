"use client";

import { useTranslations } from "next-intl";
import { useAppLocale } from "@/components/IntlProvider";
import CheckoutModal from "@/components/models/CheckoutModal";
import useLoginModel from "@/hook/useLoginModal";
import { ASSISTANT_NAMES, AssistantName, ChatListingCard } from "@/types";
import axios from "axios";
import { differenceInCalendarDays } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { Range } from "react-date-range";
import { AiFillStar } from "react-icons/ai";
import { BsChatDotsFill, BsStars } from "react-icons/bs";
import { FiRefreshCw, FiRotateCcw, FiSend } from "react-icons/fi";
import { IoMdClose } from "react-icons/io";
import { toast } from "react-toastify";

interface SearchContext {
  startDate?: string;
  endDate?: string;
  guestCount?: number;
}

interface UIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: ChatListingCard[];
  searchContext?: SearchContext;
}

const QUICK_PROMPTS = [
  "Best beach destinations in Asia?",
  "Stays for 5 couples and 4 children",
  "Suggest a villa with a pool under $300",
  "Tips for budget-friendly family travel",
];

function pickRandomAssistantName(exclude?: AssistantName): AssistantName {
  const filtered = exclude
    ? ASSISTANT_NAMES.filter((n) => n !== exclude)
    : [...ASSISTANT_NAMES];
  const pool = filtered.length > 0 ? filtered : [...ASSISTANT_NAMES];
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return pool[buf[0] % pool.length];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildWelcomeMessage(name: AssistantName): UIMessage {
  return {
    id: "welcome",
    role: "assistant",
    content: `Hi! I'm ${name}, your AI assistant at Euphoria. I'm here to help you plan your next getaway. What are you looking for today?`,
  };
}

function TravelChatbot() {
  const t = useTranslations("Chatbot");
  const tRes = useTranslations("Reservation");
  const locale = useAppLocale();
  const router = useRouter();
  const loginModal = useLoginModel();
  const numLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const [isOpen, setIsOpen] = useState(false);
  const [assistantName, setAssistantName] = useState<AssistantName | null>(null);
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedMessages, setFailedMessages] = useState<UIMessage[] | null>(
    null
  );
  const [bookingTarget, setBookingTarget] = useState<{
    listing: ChatListingCard;
    dateRange: Range;
    guestCount?: number;
  } | null>(null);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);

  const quickPrompts = [
    t("prompt1"),
    t("prompt2"),
    t("prompt3"),
    t("prompt4"),
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const selected = pickRandomAssistantName();
    setAssistantName(selected);
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: t("welcome", { name: selected }),
      },
    ]);
  }, [locale]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen, error]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const requestReply = async (
    conversation: UIMessage[],
    activeName: AssistantName
  ) => {
    setError(null);
    setFailedMessages(null);
    setIsLoading(true);

    try {
      const payloadMessages = conversation
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const response = await axios.post<{
        reply: string;
        source: "gemini";
        listings?: ChatListingCard[];
        searchContext?: SearchContext;
      }>("/api/chat", {
        assistantName: activeName,
        messages: payloadMessages,
      });

      const assistantMessage: UIMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.data.reply,
        listings: response.data.listings || [],
        searchContext: response.data.searchContext,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      const message = err?.response?.data?.error || t("unavailable");
      setError(message);
      setFailedMessages(conversation);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading || !assistantName) return;

    const userMessage: UIMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    await requestReply(nextMessages, assistantName);
  };

  const handleRetry = () => {
    if (!failedMessages || isLoading || !assistantName) return;
    requestReply(failedMessages, assistantName);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    const nextName = pickRandomAssistantName(assistantName ?? undefined);
    setAssistantName(nextName);
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: t("welcome", { name: nextName }),
      },
    ]);
    setError(null);
    setFailedMessages(null);
  };

  const handleOpenBooking = async (
    listing: ChatListingCard,
    searchContext?: SearchContext
  ) => {
    if (!searchContext?.startDate || !searchContext?.endDate) {
      setIsOpen(false);
      router.push(`/listings/${listing.id}`);
      return;
    }

    try {
      const sessionRes = await fetch("/api/auth/session");
      const session = sessionRes.ok ? await sessionRes.json() : null;
      if (!session?.user?.email) {
        loginModal.onOpen();
        return;
      }
    } catch {
      loginModal.onOpen();
      return;
    }

    setBookingTarget({
      listing,
      dateRange: {
        startDate: new Date(searchContext.startDate),
        endDate: new Date(searchContext.endDate),
        key: "selection",
      },
      guestCount: searchContext.guestCount,
    });
  };

  const handleConfirmChatBooking = async (paymentMethod: string) => {
    if (!bookingTarget) return;
    const { listing, dateRange, guestCount } = bookingTarget;
    const start = dateRange.startDate || new Date();
    const end = dateRange.endDate || new Date();
    const dayCount = Math.max(1, differenceInCalendarDays(end, start));
    const totalPrice = dayCount * listing.price;

    setIsBookingSubmitting(true);
    try {
      await axios.post("/api/reservations", {
        totalPrice,
        startDate: start,
        endDate: end,
        listingId: listing.id,
        paymentMethod,
        guestCount,
      });

      toast.success(tRes("bookingConfirmed"));
      setBookingTarget(null);
      setMessages((prev) => [
        ...prev,
        {
          id: `confirmed-${Date.now()}`,
          role: "assistant",
          content: `Booking confirmed for ${listing.title}! Your reservation is now saved in My Trips.`,
        },
      ]);
      if (window.location.pathname === "/trips") {
        window.location.reload();
      } else {
        router.refresh();
      }
    } catch (err: any) {
      if (err?.response?.status === 401) {
        setBookingTarget(null);
        loginModal.onOpen();
        return;
      }
      toast.error(err?.response?.data?.error || tRes("bookingFailed"));
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  if (!assistantName) {
    return null;
  }

  return (
    <>
      {bookingTarget && (
        <CheckoutModal
          isOpen={Boolean(bookingTarget)}
          onClose={() => setBookingTarget(null)}
          onConfirm={handleConfirmChatBooking}
          isLoading={isBookingSubmitting}
          listingTitle={bookingTarget.listing.title}
          listingImage={bookingTarget.listing.imageSrc}
          pricePerNight={bookingTarget.listing.price}
          dateRange={bookingTarget.dateRange}
        />
      )}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <div
          role="dialog"
          aria-label={`${assistantName} - Euphoria AI Assistant`}
          className="flex h-[540px] max-h-[82vh] w-[calc(100vw-2.5rem)] sm:w-[390px] flex-col overflow-hidden rounded-2xl border border-silver bg-pearl shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-silver bg-gradient-to-r from-powder via-pearl to-lilac px-4 py-3.5 text-neutral-900">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-pearl/80 border border-silver">
                <BsStars size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  {assistantName}
                </h3>
                <p className="text-[11px] text-slate-muted">
                  {t("subtitle")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClear}
                title={t("resetChat")}
                aria-label={t("resetChat")}
                className="rounded-full p-1.5 text-neutral-700 hover:bg-powder/60 transition"
              >
                <FiRotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t("closeChat")}
                className="rounded-full p-1.5 text-neutral-700 hover:bg-powder/60 transition"
              >
                <IoMdClose size={18} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto bg-pearl p-4 space-y-3">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div key={msg.id} className="flex flex-col gap-2">
                  <div
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        isUser
                          ? "rounded-br-sm bg-powder border border-silver text-neutral-900 shadow-sm"
                          : "rounded-bl-sm border border-silver bg-lilac/35 text-neutral-800 shadow-sm"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>

                  {!isUser && msg.listings && msg.listings.length > 0 && (
                    <div className="flex flex-col gap-2.5 pl-1">
                      {msg.listings.map((item) => {
                        const loc = item.city
                          ? `${item.city}, ${item.country}`
                          : item.country;
                        const query = new URLSearchParams();
                        if (msg.searchContext?.startDate) {
                          query.set("startDate", msg.searchContext.startDate);
                        }
                        if (msg.searchContext?.endDate) {
                          query.set("endDate", msg.searchContext.endDate);
                        }
                        if (msg.searchContext?.guestCount) {
                          query.set(
                            "guestCount",
                            String(msg.searchContext.guestCount)
                          );
                        }
                        const qsStr = query.toString();
                        const href = `/listings/${item.id}${
                          qsStr ? `?${qsStr}` : ""
                        }`;
                        const isAvailable =
                          item.availabilityStatus === "available";
                        return (
                          <div
                            key={item.id}
                            className="flex gap-3 rounded-xl border border-silver bg-pearl p-2.5 shadow-sm hover:border-[#7B92C9] hover:shadow-euphoria transition-all duration-300"
                          >
                            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                              <Image
                                src={item.imageSrc}
                                alt={item.title}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="flex flex-1 flex-col justify-between min-w-0 gap-1">
                              <div>
                                <div className="flex items-center justify-between gap-1">
                                  <p className="truncate text-xs font-semibold text-neutral-900">
                                    {item.title}
                                  </p>
                                  {item.rating !== null && (
                                    <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-neutral-700 shrink-0">
                                      <AiFillStar
                                        className="text-[#7B92C9]"
                                        size={12}
                                      />
                                      {item.rating.toFixed(1)}
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-[11px] text-neutral-500">
                                  {loc} · {item.guestCount} guests
                                </p>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <div className="flex flex-col">
                                  <span className="text-xs font-bold text-neutral-900">
                                    ₹{item.price.toLocaleString(numLocale)}
                                    <span className="font-normal text-neutral-500">
                                      /night
                                    </span>
                                  </span>
                                  <span
                                    className={`text-[10px] font-semibold ${
                                      isAvailable
                                        ? "text-emerald-700"
                                        : "text-amber-700"
                                    }`}
                                  >
                                    {isAvailable
                                      ? "● Available for dates"
                                      : "○ Check calendar"}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {msg.searchContext?.startDate &&
                                    msg.searchContext?.endDate && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleOpenBooking(
                                            item,
                                            msg.searchContext
                                          )
                                        }
                                        className="rounded-lg bg-rose-500 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-600 transition"
                                      >
                                        Book Now
                                      </button>
                                    )}
                                  <Link
                                    href={href}
                                    onClick={() => setIsOpen(false)}
                                    className="rounded-lg bg-neutral-900 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-neutral-800 transition"
                                  >
                                    View Property
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {messages.length === 1 && !isLoading && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                  {t("tryAsking")}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-silver bg-pearl px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-[#7B92C9] hover:text-[#7B92C9] transition text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-4 py-2.5 text-xs text-neutral-500 shadow-sm">
                  {assistantName}...
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-xl border border-silver bg-lilac/40 px-3.5 py-2.5 text-xs text-neutral-800"
              >
                <span>{error}</span>
                {failedMessages && (
                  <button
                    type="button"
                    onClick={handleRetry}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 self-start rounded-lg border border-silver bg-pearl px-2.5 py-1 text-xs font-semibold text-[#7B92C9] hover:bg-powder/40 transition disabled:opacity-50"
                  >
                    <FiRefreshCw size={12} />
                    <span>{t("retry")}</span>
                  </button>
                )}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-silver bg-gradient-to-r from-powder via-pearl to-lilac p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("placeholder")}
              maxLength={1000}
              disabled={isLoading}
              className="flex-1 rounded-full border border-silver bg-pearl/90 px-4 py-2 text-sm text-neutral-900 placeholder:text-slate-muted focus:border-slate-muted focus:bg-pearl focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-pearl hover:bg-neutral-800 transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <FiSend size={15} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? t("closeChat") : t("openChat")}
        className="flex items-center gap-2 rounded-full border border-silver bg-gradient-to-r from-powder to-lilac px-4 py-3 text-sm font-semibold text-neutral-900 shadow-md hover:shadow-euphoria-lg transition-all duration-300 cursor-pointer"
      >
        {isOpen ? <IoMdClose size={18} /> : <BsChatDotsFill size={17} />}
        <span className="hidden sm:inline">
          {isOpen ? t("closeChat") : t("openChat")}
        </span>
      </button>
    </div>
    </>
  );
}

export default TravelChatbot;
