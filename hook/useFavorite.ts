"use client";

import { SafeUser } from "@/types";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import useLoginModel from "./useLoginModal";

type Props = {
  listingId: string;
  currentUser?: SafeUser | null;
};

// Shared client-side favorite state so:
// 1. Rapid heart clicks never race across Vercel serverless instances.
// 2. Duplicate cards for the same listing stay in sync instantly.
// 3. Hearts never flicker back to unfilled while router.refresh() is still pending.
let favoriteRequestChain: Promise<void> = Promise.resolve();
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
let lastKnownUserId: string | null = null;
const favoriteOverrides = new Map<string, boolean>();
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((cb) => cb());
}

function resetIfUserChanged(userId: string | null) {
  if (lastKnownUserId !== userId) {
    lastKnownUserId = userId;
    favoriteOverrides.clear();
  }
}

function scheduleRefresh(router: ReturnType<typeof useRouter>) {
  if (refreshTimer) {
    clearTimeout(refreshTimer);
  }
  refreshTimer = setTimeout(() => {
    refreshTimer = null;
    router.refresh();
  }, 400);
}

/**
 * Wait for any queued favorite toggle requests to finish saving to Supabase.
 * Used before hard-navigating to /favorites so no rapid click is lost.
 */
export function flushFavoriteRequests(): Promise<void> {
  return favoriteRequestChain.catch(() => {});
}

function useFavorite({ listingId, currentUser }: Props) {
  const router = useRouter();
  const loginModel = useLoginModel();
  const userId = currentUser?.id ?? null;

  const serverFav = Boolean(currentUser?.favoriteIds?.includes(listingId));

  const getEffectiveFavorite = useCallback(() => {
    if (!userId) return false;
    if (lastKnownUserId === userId && favoriteOverrides.has(listingId)) {
      return favoriteOverrides.get(listingId) as boolean;
    }
    return serverFav;
  }, [userId, listingId, serverFav]);

  const [hasFavorite, setHasFavorite] = useState<boolean>(getEffectiveFavorite);

  useEffect(() => {
    resetIfUserChanged(userId);
    // Once server props catch up with an override, we can drop the override.
    if (
      favoriteOverrides.has(listingId) &&
      favoriteOverrides.get(listingId) === serverFav
    ) {
      favoriteOverrides.delete(listingId);
    }
    setHasFavorite(getEffectiveFavorite());
  }, [userId, listingId, serverFav, getEffectiveFavorite]);

  useEffect(() => {
    const sync = () => setHasFavorite(getEffectiveFavorite());
    subscribers.add(sync);
    return () => {
      subscribers.delete(sync);
    };
  }, [getEffectiveFavorite]);

  const toggleFavorite = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();

      if (!currentUser) {
        return loginModel.onOpen();
      }

      resetIfUserChanged(currentUser.id);

      const currentState = getEffectiveFavorite();
      const nextState = !currentState;

      favoriteOverrides.set(listingId, nextState);
      notifySubscribers();

      favoriteRequestChain = favoriteRequestChain
        .catch(() => {})
        .then(async () => {
          try {
            const res = nextState
              ? await axios.post(`/api/favorites/${listingId}`)
              : await axios.delete(`/api/favorites/${listingId}`);

            // Keep override aligned with the authoritative array returned by Supabase
            // so the heart never reverts while router.refresh() is still in flight.
            const returnedIds: unknown = res?.data?.favoriteIds;
            if (Array.isArray(returnedIds)) {
              favoriteOverrides.set(
                listingId,
                returnedIds.includes(listingId)
              );
              notifySubscribers();
            }

            scheduleRefresh(router);
          } catch {
            favoriteOverrides.set(listingId, currentState);
            notifySubscribers();
            toast.error("Could not update favorite");
          }
        });
    },
    [currentUser, getEffectiveFavorite, listingId, loginModel, router]
  );

  return {
    hasFavorite,
    toggleFavorite,
  };
}

export default useFavorite;
