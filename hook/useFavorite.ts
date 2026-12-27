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

// Serialize all favorite toggle requests across the whole browser session so
// rapid heart clicks never race across Vercel serverless instances.
let favoriteRequestChain: Promise<void> = Promise.resolve();
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
const optimisticOverrides = new Map<string, boolean>();

function scheduleRefresh(router: ReturnType<typeof useRouter>) {
  if (refreshTimer) {
    clearTimeout(refreshTimer);
  }
  refreshTimer = setTimeout(() => {
    refreshTimer = null;
    router.refresh();
  }, 350);
}

function useFavorite({ listingId, currentUser }: Props) {
  const router = useRouter();
  const loginModel = useLoginModel();

  const serverFav = Boolean(currentUser?.favoriteIds?.includes(listingId));
  const [hasFavorite, setHasFavorite] = useState<boolean>(() => {
    const override = optimisticOverrides.get(listingId);
    return override !== undefined ? override : serverFav;
  });

  useEffect(() => {
    if (!optimisticOverrides.has(listingId)) {
      setHasFavorite(serverFav);
    }
  }, [serverFav, listingId]);

  const toggleFavorite = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();

      if (!currentUser) {
        return loginModel.onOpen();
      }

      const nextState = !hasFavorite;
      optimisticOverrides.set(listingId, nextState);
      setHasFavorite(nextState);

      favoriteRequestChain = favoriteRequestChain
        .catch(() => {})
        .then(async () => {
          try {
            if (nextState) {
              await axios.post(`/api/favorites/${listingId}`);
            } else {
              await axios.delete(`/api/favorites/${listingId}`);
            }
            optimisticOverrides.delete(listingId);
            scheduleRefresh(router);
          } catch {
            optimisticOverrides.delete(listingId);
            setHasFavorite(!nextState);
            toast.error("Could not update favorite");
          }
        });
    },
    [currentUser, hasFavorite, listingId, loginModel, router]
  );

  return {
    hasFavorite,
    toggleFavorite,
  };
}

export default useFavorite;
