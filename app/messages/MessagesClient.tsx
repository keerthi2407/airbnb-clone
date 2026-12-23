"use client";

import { useFormatter, useTranslations } from "next-intl";
import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import Container from "@/components/Container";
import Heading from "@/components/Heading";
import { SafeMessage, SafeUser } from "@/types";
import axios from "axios";
import { format } from "date-fns";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

type Props = {
  currentUser: SafeUser;
};

function MessagesClient({ currentUser }: Props) {
  const t = useTranslations("Pages");
  const formatDate = useFormatter();
  const params = useSearchParams();
  const initialHostId = params?.get("hostId") || "";
  const initialHostName = params?.get("hostName") || "Host";
  const initialListingId = params?.get("listingId") || "";

  const [messages, setMessages] = useState<SafeMessage[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState(initialHostId);
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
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
      .catch(() => setMessages([]));
  }, [currentUser.id]);

  const partners = useMemo(() => {
    const map = new Map<
      string,
      { id: string; name: string; image: string | null }
    >();

    if (initialHostId && initialHostId !== currentUser.id) {
      map.set(initialHostId, {
        id: initialHostId,
        name: initialHostName,
        image: null,
      });
    }

    (Array.isArray(messages) ? messages : []).forEach((m) => {
      const otherId =
        m.senderId === currentUser.id ? m.receiverId : m.senderId;
      const otherUser = m.senderId === currentUser.id ? m.receiver : m.sender;
      if (otherId && !map.has(otherId)) {
        map.set(otherId, {
          id: otherId,
          name: otherUser?.name || "Guest / Host",
          image: otherUser?.image || null,
        });
      }
    });

    return Array.from(map.values());
  }, [messages, currentUser.id, initialHostId, initialHostName]);

  const activePartnerId = selectedPartnerId || partners[0]?.id || "";

  const threadMessages = useMemo(() => {
    return messages.filter(
      (m) =>
        (m.senderId === currentUser.id && m.receiverId === activePartnerId) ||
        (m.receiverId === currentUser.id && m.senderId === activePartnerId)
    );
  }, [messages, currentUser.id, activePartnerId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePartnerId || !text.trim()) return;

    if (activePartnerId.startsWith("demo-")) {
      const localMsg: SafeMessage = {
        id: `local-${Date.now()}`,
        senderId: currentUser.id,
        receiverId: activePartnerId,
        listingId: initialListingId || null,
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
        listingId: initialListingId || null,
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
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 border border-silver rounded-2xl overflow-hidden min-h-[55vh] bg-pearl shadow-sm">
          <div className="border-r border-silver bg-powder/25 p-4 flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase text-neutral-500 mb-2">
              {t("conversations")}
            </p>
            {partners.length === 0 ? (
              <p className="text-sm text-neutral-500">
                {t("noConversations")}
              </p>
            ) : (
              partners.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPartnerId(p.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl text-left transition ${
                    activePartnerId === p.id
                      ? "bg-pearl shadow-sm border border-silver"
                      : "hover:bg-powder/40"
                  }`}
                >
                  <Avatar src={p.image} userName={p.name} />
                  <span className="font-semibold text-sm truncate">
                    {p.name}
                  </span>
                </button>
              ))
            )}
          </div>

          <div className="md:col-span-2 flex flex-col justify-between p-4">
            <div className="flex flex-col gap-3 overflow-y-auto max-h-[42vh] pr-2">
              {threadMessages.length === 0 ? (
                <div className="text-sm text-neutral-400 text-center my-16">
                  {t("startConversation")}
                </div>
              ) : (
                threadMessages.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                        isMine
                          ? "self-end bg-powder text-neutral-900 border border-silver"
                          : "self-start bg-lilac/60 text-neutral-900"
                      }`}
                    >
                      <p>{msg.content}</p>
                      <span
                        className={`text-[10px] mt-1 ${
                          isMine ? "text-neutral-300" : "text-neutral-500"
                        }`}
                      >
                        {formatDate.dateTime(new Date(msg.createdAt), {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSend} className="mt-4 flex gap-3 border-t pt-4">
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
                className="flex-1 border border-neutral-300 rounded-full px-4 py-2.5 text-sm outline-none focus:border-black"
              />
              <div className="w-28">
                <Button
                  label={isSending ? "..." : t("send")}
                  disabled={!activePartnerId || isSending}
                  small
                  onClick={() => {}}
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </Container>
  );
}

export default MessagesClient;
