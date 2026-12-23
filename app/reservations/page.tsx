import { getServerTranslations } from "@/i18n/server";
import ClientOnly from "@/components/ClientOnly";
import EmptyState from "@/components/EmptyState";
import React from "react";
import getCurrentUser from "../actions/getCurrentUser";
import getReservation from "../actions/getReservations";
import ReservationsClient from "./ReservationsClient";

export const dynamic = "force-dynamic";

type Props = {};

const ReservationsPage = async (props: Props) => {
  const currentUser = await getCurrentUser();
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

  const reservations = await getReservation({
    authorId: currentUser.id,
  });

  if (reservations.length === 0) {
    return (
      <ClientOnly>
        <EmptyState
          title={t("noReservationsTitle")}
          subtitle={t("noReservationsSubtitle")}
        />
      </ClientOnly>
    );
  }

  return (
    <ClientOnly>
      <ReservationsClient
        reservations={reservations}
        currentUser={currentUser}
      />
    </ClientOnly>
  );
};

export default ReservationsPage;
