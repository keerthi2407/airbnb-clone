"use client";

import Avatar from "@/components/Avatar";
import Container from "@/components/Container";
import Heading from "@/components/Heading";
import { useAppLocale } from "@/components/IntlProvider";
import { SafeMessage, SafeUser } from "@/types";
import axios from "axios";
import { useFormatter, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FiExternalLink,
  FiHome,
  FiMessageSquare,
  FiSearch,
  FiSend,
} from "react-icons/fi";
import { toast } from "react-toastify";

type Props = {
  currentUser: SafeUser;
};

type PartnerSummary = {
  id: string;
  name: string;
  email: string | null;
  image: string | null;
  listing: NonNullable<SafeMessage["listing"]> | null;
  listingTitleFallback: string | null;
  lastMessage: string;
  lastAt: string | null;
  isGuestInquiry: boolean;
  messageCount: number;
};

function MessagesClient({ currentUser }: Props) {
  const t = useTranslations("Pages");
  const locale = useAppLocale();
  const formatDate = useFormatter();
  const numLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const params = useSearchParams();
  const initialHostId = params?.get("hostId") || "";
  const initialHostName = params?.get("hostName") || "Host";
  const initialListingId = params?.get("listingId") || "";
  const initialListingTitle = params?.get("listingTitle") || "";

  const [messages, setMessages] = useState<SafeMessage[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState(initialHostId);
  const [searchQuery, setSearchQuery] = useState("");
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsLoading(true);
    axios
      .get("/api/messages")
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        setMessages(list);
        try {
          window.localStorage.setItem(
            `euphoria_messages_seen_${currentUser.id}`,
            new Date().toISOString()
          );
          window.dispatchEvent(new Event("euphoria-messages-seen"));
        } catch {
          // Ignore storage errors
        }
      })
      .catch(() => setMessages([]))
      .finally(() => setIsLoading(false));
  }, [currentUser.id]);

  const partners = useMemo(() => {
    const map = new Map<string, PartnerSummary>();

    if (initialHostId && initialHostId !== currentUser.id) {
      map.set(initialHostId, {
        id: initialHostId,
        name: initialHostName,
        email: null,
        image: null,
        listing: null,
        listingTitleFallback: initialListingTitle || null,
        lastMessage: "",
        lastAt: null,
        isGuestInquiry: false,
        messageCount: 0,
      });
    }

    (Array.isArray(messages) ? messages : []).forEach((m) => {
      const isIncoming = m.receiverId === currentUser.id;
      const otherId = isIncoming ? m.senderId : m.receiverId;
      const otherUser = isIncoming ? m.sender : m.receiver;
      if (!otherId) return;

      const existing = map.get(otherId);
      const nextListing = m.listing ?? existing?.listing ?? null;
      const ownsListing =
        nextListing?.userId && nextListing.userId === currentUser.id;
      const isGuestInquiry = Boolean(
        ownsListing || (!nextListing && isIncoming) || existing?.isGuestInquiry
      );

      map.set(otherId, {
        id: otherId,
        name: otherUser?.name || existing?.name || "Guest / Host",
        email: otherUser?.email ?? existing?.email ?? null,
        image: otherUser?.image ?? existing?.image ?? null,
        listing: nextListing,
        listingTitleFallback:
          nextListing?.title ?? existing?.listingTitleFallback ?? null,
        lastMessage: m.content,
        lastAt: m.createdAt,
        isGuestInquiry,
        messageCount: (existing?.messageCount ?? 0) + 1,
      });
    });

    return Array.from(map.values()).sort((a, b) => {
      if (!a.lastAt && !b.lastAt) return 0;
      if (!a.lastAt) return -1;
      if (!b.lastAt) return 1;
      return new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime();
    });
  }, [messages, currentUser.id, initialHostId, initialHostName, initialListingTitle]);

  const filteredPartners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return partners;
    return partners.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.email || "").toLowerCase().includes(q) ||
        (p.listing?.title || p.listingTitleFallback || "")
          .toLowerCase()
          .includes(q) ||
        p.lastMessage.toLowerCase().includes(q)
    );
  }, [partners, searchQuery]);

  const activePartnerId = selectedPartnerId || partners[0]?.id || "";
  const activePartner = useMemo(
    () => partners.find((p) => p.id === activePartnerId) || null,
    [partners, activePartnerId]
  );

  const threadMessages = useMemo(() => {
    return messages.filter(
      (m) =>
        (m.senderId === currentUser.id && m.receiverId === activePartnerId) ||
        (m.receiverId === currentUser.id && m.senderId === activePartnerId)
    );
  }, [messages, currentUser.id, activePartnerId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [threadMessages.length, activePartnerId]);

  const activeListingId = activePartner?.listing?.id || initialListingId || null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePartnerId || !text.trim()) return;

    if (activePartnerId.startsWith("demo-")) {
      const localMsg: SafeMessage = {
        id: `local-${Date.now()}`,
        senderId: currentUser.id,
        receiverId: activePartnerId,
        listingId: activeListingId,
        content: text.trim(),
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, localMsg]);
      setText("");
      toast.success(t("messageSent"));
      return;
    }

    setIsSending(true);
    try {
      const res = await axios.post("/api/messages", {
        receiverId: activePartnerId,
        listingId: activeListingId,
        content: text.trim(),
      });
      setMessages((prev) => [...prev, res.data]);
      setText("");
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Could not send message");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Container>
      <div className="pt-8">
        <Heading title={t("messagesTitle")} subtitle={t("messagesSubtitle")} />

        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 border border-silver rounded-3xl overflow-hidden min-h-[64vh] bg-pearl shadow-md">
          {/* Left Sidebar: Conversations */}
          <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-silver bg-gradient-to-b from-powder/35 via-pearl to-lilac/20 flex flex-col">
            <div className="p-4 border-b border-silver/70 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-muted">
                  {t("conversations")} ({partners.length})
                </p>
              </div>
              <div className="relative">
                <FiSearch
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-muted"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("searchConversations")}
                  className="w-full rounded-full border border-silver bg-pearl pl-9 pr-3.5 py-2 text-xs text-neutral-900 placeholder:text-slate-muted outline-none focus:border-slate-muted transition"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 max-h-[52vh]">
              {isLoading ? (
                <div className="space-y-2 p-1">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-16 rounded-2xl bg-powder/40 animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredPartners.length === 0 ? (
                <div className="p-6 text-center flex flex-col items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-powder/60 text-neutral-700">
                    <FiMessageSquare size={20} />
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {t("noConversations")}
                  </p>
                  <Link
                    href="/"
                    className="rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 transition"
                  >
                    {t("browseStays")}
                  </Link>
                </div>
              ) : (
                filteredPartners.map((p) => {
                  const isActive = activePartnerId === p.id;
                  const propTitle =
                    p.listing?.title || p.listingTitleFallback || null;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPartnerId(p.id)}
                      className={`w-full flex items-start gap-3 p-3 rounded-2xl text-left border transition cursor-pointer ${
                        isActive
                          ? "bg-pearl border-slate-muted/60 shadow-sm"
                          : "border-transparent hover:bg-powder/40"
                      }`}
                    >
                      <Avatar src={p.image} userName={p.name} />
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-neutral-900 truncate">
                            {p.name}
                          </span>
                          {p.lastAt && (
                            <span className="text-[10px] text-slate-muted shrink-0">
                              {formatDate.dateTime(new Date(p.lastAt), {
                                day: "numeric",
                                month: "short",
                              })}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              p.isGuestInquiry
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-lilac/70 text-neutral-800"
                            }`}
                          >
                            {p.isGuestInquiry ? t("guestInquiry") : t("hostChat")}
                          </span>
                          {propTitle ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-neutral-700 bg-powder/70 px-2 py-0.5 rounded-full max-w-[140px] truncate">
                              <FiHome size={10} className="shrink-0" />
                              <span className="truncate">{propTitle}</span>
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-muted">
                              {t("generalInquiry")}
                            </span>
                          )}
                        </div>

                        {p.lastMessage && (
                          <p className="text-xs text-neutral-500 truncate">
                            {p.lastMessage}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Panel: Active Thread */}
          <section className="md:col-span-8 flex flex-col bg-pearl">
            {/* Header with Guest + Property Context */}
            {activePartner && (
              <div className="border-b border-silver/80 bg-white/70 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={activePartner.image}
                    userName={activePartner.name}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm text-neutral-900 truncate">
                        {activePartner.name}
                      </p>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          activePartner.isGuestInquiry
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-lilac/70 text-neutral-800"
                        }`}
                      >
                        {activePartner.isGuestInquiry
                          ? t("guestInquiry")
                          : t("hostChat")}
                      </span>
                    </div>
                    {activePartner.email && (
                      <p className="text-xs text-neutral-500 truncate">
                        {activePartner.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Linked Property Banner for Host Clarity */}
                {activePartner.listing ? (
                  <Link
                    href={`/listings/${activePartner.listing.id}`}
                    className="flex items-center gap-3 rounded-xl border border-silver bg-powder/35 hover:bg-powder/60 px-3 py-2 transition max-w-full"
                  >
                    <div className="relative h-10 w-12 rounded-lg overflow-hidden shrink-0 bg-powder/50">
                      <Image
                        src={activePartner.listing.imageSrc}
                        alt={activePartner.listing.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-muted">
                        {t("aboutProperty")}
                      </p>
                      <p className="text-xs font-bold text-neutral-900 truncate max-w-[160px]">
                        {activePartner.listing.title}
                      </p>
                      <p className="text-[11px] text-neutral-600">
                        ₹{activePartner.listing.price.toLocaleString(numLocale)}
                      </p>
                    </div>
                    <FiExternalLink
                      size={14}
                      className="text-neutral-600 shrink-0"
                    />
                  </Link>
                ) : activePartner.listingTitleFallback ? (
                  <div className="flex items-center gap-2 rounded-xl border border-silver bg-powder/35 px-3 py-2">
                    <FiHome size={14} className="text-neutral-700 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-muted">
                        {t("aboutProperty")}
                      </p>
                      <p className="text-xs font-bold text-neutral-900 truncate max-w-[160px]">
                        {activePartner.listingTitleFallback}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3 max-h-[45vh] min-h-[280px]">
              {threadMessages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-lilac/40 text-neutral-700">
                    <FiMessageSquare size={20} />
                  </div>
                  <p className="text-sm text-neutral-500">
                    {t("startConversation")}
                  </p>
                </div>
              ) : (
                threadMessages.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[78%] gap-1 ${
                        isMine ? "self-end items-end" : "self-start items-start"
                      }`}
                    >
                      <div
                        className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                          isMine
                            ? "rounded-br-sm bg-powder text-neutral-900 border border-silver"
                            : "rounded-bl-sm bg-lilac/50 text-neutral-900 border border-silver/70"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                      </div>
                      <span className="text-[10px] text-slate-muted px-1">
                        {formatDate.dateTime(new Date(msg.createdAt), {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="border-t border-silver/80 bg-white/70 px-4 py-3 flex items-center gap-2.5"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={!activePartnerId || isSending}
                placeholder={
                  activePartnerId
                    ? t("writeMessage")
                    : t("selectConversation")
                }
                className="flex-1 border border-silver rounded-full bg-pearl px-4 py-2.5 text-sm text-neutral-900 placeholder:text-slate-muted outline-none focus:border-slate-muted transition disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!activePartnerId || isSending || !text.trim()}
                className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                <FiSend size={14} />
                <span className="hidden sm:inline">
                  {isSending ? "..." : t("send")}
                </span>
              </button>
            </form>
          </section>
        </div>
      </div>
    </Container>
  );
}

export default MessagesClient;
