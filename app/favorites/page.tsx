import { getServerTranslations } from "@/i18n/server";
import ClientOnly from "@/components/ClientOnly";
import EmptyState from "@/components/EmptyState";
import React from "react";
import getCurrentUser from "../actions/getCurrentUser";
import getFavoriteListings from "../actions/getFavoriteListings";
import FavoritesClient from "./FavoritesClient";

type Props = {};

const FavoritePage = async (props: Props) => {
  const currentUser = await getCurrentUser();
  const listings = await getFavoriteListings();
  const t = getServerTranslations("EmptyState");

  if (!currentUser) {
    return (
      <ClientOnly>
        <EmptyState
          title={t("unauthorizedTitle")}
          subtitle={t("unauthorizedSubtitle")}
        />
      </ClientOnly>
    );
  }

  if (listings.length === 0) {
    return (
      <ClientOnly>
        <EmptyState
          title={t("noFavoritesTitle")}
          subtitle={t("noFavoritesSubtitle")}
        />
      </ClientOnly>
    );
  }

  return (
    <ClientOnly>
      <FavoritesClient listings={listings} currentUser={currentUser} />
    </ClientOnly>
  );
};

export default FavoritePage;
