"use client";

import { useTranslations } from "next-intl";
import { flushFavoriteRequests } from "@/hook/useFavorite";
import useLoginModel from "@/hook/useLoginModal";
import useRegisterModal from "@/hook/useRegisterModal";
import useRentModal from "@/hook/useRentModal";
import Link from "next/link";

import { SafeUser } from "@/types";
import { signOut } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { AiOutlineMenu } from "react-icons/ai";
import { FaUser } from "react-icons/fa";
import Avatar from "../Avatar";
import MenuItem from "./MenuItem";

type Props = {
  currentUser?: SafeUser | null;
};

function UserMenu({ currentUser }: Props) {
  const t = useTranslations("Navbar");
  const registerModel = useRegisterModal();
  const loginModel = useLoginModel();
  const rentModel = useRentModal();
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [sessionUser, setSessionUser] = useState<{
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null>(null);

  useEffect(() => {
    if (currentUser) {
      setSessionUser(null);
      return;
    }
    fetch("/api/auth/session")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.email) {
          setSessionUser(data.user);
        }
      })
      .catch(() => {});
  }, [currentUser]);

  const activeUser = currentUser || sessionUser;

  useEffect(() => {
    const userId = currentUser?.id;
    if (!userId) {
      setUnreadCount(0);
      return;
    }

    const fetchUnread = async () => {
      try {
        const res = await fetch("/api/messages", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data)) return;
        const lastSeenRaw =
          typeof window !== "undefined"
            ? window.localStorage.getItem(`euphoria_messages_seen_${userId}`)
            : null;
        const lastSeenMs = lastSeenRaw ? new Date(lastSeenRaw).getTime() : 0;
        const count = data.filter((m: any) => {
          if (m.receiverId !== userId) return false;
          const createdMs = new Date(m.createdAt).getTime();
          return Number.isFinite(createdMs) && createdMs > lastSeenMs;
        }).length;
        setUnreadCount(count);
      } catch {
        // Ignore transient polling errors
      }
    };

    const initialTimer = window.setTimeout(fetchUnread, 2500);
    const onSeen = () => setUnreadCount(0);
    window.addEventListener("euphoria-messages-seen", onSeen);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchUnread();
      }
    }, 60000);

    return () => {
      window.clearTimeout(initialTimer);
      window.removeEventListener("euphoria-messages-seen", onSeen);
      window.clearInterval(interval);
    };
  }, [currentUser?.id]);

  const toggleOpen = useCallback(() => {
    setIsOpen((value) => !value);
  }, []);

  const onRent = useCallback(() => {
    setIsOpen(false);
    if (!currentUser) {
      return loginModel.onOpen();
    }

    rentModel.onOpen();
  }, [currentUser, loginModel, rentModel]);

  const onFavorites = useCallback(async () => {
    setIsOpen(false);
    await flushFavoriteRequests();
    window.location.assign("/favorites");
  }, []);

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={toggleOpen}
        aria-label={t("myProfile")}
        className="relative flex flex-row items-center gap-2.5 rounded-full border border-silver bg-pearl pl-3 pr-2 py-1.5 shadow-sm hover:bg-powder/40 hover:shadow-euphoria transition-all duration-300 cursor-pointer text-neutral-800"
      >
        {unreadCount > 0 && (
          <span
            aria-label={`${unreadCount} unread messages`}
            className="absolute -top-1 -right-1 inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white shadow ring-2 ring-pearl"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
        <AiOutlineMenu size={16} />
        <div className="hidden md:flex items-center gap-2">
          {activeUser ? (
            <>
              <Avatar src={activeUser?.image!} userName={activeUser?.name} />
              {activeUser?.name && (
                <span className="text-xs font-semibold text-neutral-800 max-w-[100px] truncate pr-1">
                  {activeUser.name.split(" ")[0]}
                </span>
              )}
            </>
          ) : (
            <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-lilac border border-silver text-pearl">
              <FaUser size={14} />
            </span>
          )}
        </div>
      </button>
      {isOpen && (
        <div className="absolute rounded-2xl shadow-lg border border-silver w-60 bg-pearl overflow-hidden right-0 top-12 text-sm z-50">
          <div className="flex flex-col cursor-pointer">
            {activeUser ? (
              <>
                <div className="px-4 py-3 border-b border-silver/60 bg-gradient-to-r from-powder/50 via-pearl to-lilac/50">
                  <p className="font-bold text-xs text-neutral-900 truncate">
                    {activeUser.name || t("defaultUser")}
                  </p>
                  <p className="text-[11px] text-slate-muted truncate">
                    {activeUser.email}
                  </p>
                </div>
                <Link href="/trips" onClick={() => setIsOpen(false)}>
                  <MenuItem onClick={() => {}} label={t("myTrips")} />
                </Link>
                <MenuItem onClick={onFavorites} label={t("myFavorites")} />
                <Link href="/reservations" onClick={() => setIsOpen(false)}>
                  <MenuItem onClick={() => {}} label={t("myReservations")} />
                </Link>
                <Link href="/properties" onClick={() => setIsOpen(false)}>
                  <MenuItem onClick={() => {}} label={t("myProperties")} />
                </Link>
                <Link href="/messages" onClick={() => setIsOpen(false)}>
                  <MenuItem
                    onClick={() => {}}
                    label={t("messages")}
                    badgeCount={unreadCount}
                  />
                </Link>
                <Link href="/profile" onClick={() => setIsOpen(false)}>
                  <MenuItem onClick={() => {}} label={t("myProfile")} />
                </Link>
                <MenuItem onClick={onRent} label={t("hostOnEuphoria")} />
                <hr className="border-silver" />
                <MenuItem
                  onClick={() => {
                    setIsOpen(false);
                    signOut();
                  }}
                  label={t("logout")}
                />
              </>
            ) : (
              <>
                <MenuItem
                  onClick={() => {
                    setIsOpen(false);
                    loginModel.onOpen();
                  }}
                  label={t("login")}
                />
                <MenuItem
                  onClick={() => {
                    setIsOpen(false);
                    registerModel.onOpen();
                  }}
                  label={t("signUp")}
                />
                <hr className="border-silver" />
                <MenuItem onClick={onRent} label={t("hostOnEuphoria")} />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserMenu;
