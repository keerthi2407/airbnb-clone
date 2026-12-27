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

function useFavorite({ listingId, currentUser }: Props) {
  const router = useRouter();
  const loginModel = useLoginModel();

  const serverFav = Boolean(currentUser?.favoriteIds?.includes(listingId));
  const [hasFavorite, setHasFavorite] = useState(serverFav);

  useEffect(() => {
    setHasFavorite(serverFav);
  }, [serverFav]);

  const toggleFavorite = useCallback(
    async (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();

      if (!currentUser) {
        return loginModel.onOpen();
      }

      const nextState = !hasFavorite;
      setHasFavorite(nextState);

      try {
        if (nextState) {
          await axios.post(`/api/favorites/${listingId}`);
        } else {
          await axios.delete(`/api/favorites/${listingId}`);
        }
        router.refresh();
      } catch {
        setHasFavorite(!nextState);
        toast.error("Could not update favorite");
      }
    },
    [currentUser, hasFavorite, listingId, loginModel, router]
  );

  return {
    hasFavorite,
    toggleFavorite,
  };
}

export default useFavorite;
