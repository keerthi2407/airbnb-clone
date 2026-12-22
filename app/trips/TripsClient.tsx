"use client";

import { useTranslations } from "next-intl";
import Container from "@/components/Container";
import Heading from "@/components/Heading";
import ListingCard from "@/components/listing/ListingCard";
import CancelReservationModal from "@/components/models/CancelReservationModal";
import { SafeReservation, SafeUser } from "@/types";
import { useRouter } from "next/navigation";
import React, { useCallback, useState } from "react";

type Props = {
  reservations: SafeReservation[];
  currentUser?: SafeUser | null;
};

function TripsClient({ reservations, currentUser }: Props) {
  const t = useTranslations("Pages");
  const router = useRouter();
  const [cancellingReservation, setCancellingReservation] =
    useState<SafeReservation | null>(null);

  const onCancelClick = useCallback(
    (id: string) => {
      const found = reservations.find((r) => r.id === id) || null;
      setCancellingReservation(found);
    },
    [reservations]
  );

  return (
    <Container>
      <CancelReservationModal
        reservation={cancellingReservation}
        onClose={() => setCancellingReservation(null)}
        onCancelled={() => router.refresh()}
      />
      <Heading
        title={t("tripsTitle")}
        subtitle={t("tripsSubtitle")}
      />
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
        {reservations.map((reservation) => (
          <div key={reservation.id} className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                {reservation.status || t("confirmed")}
              </span>
              {reservation.paymentMethod && (
                <span className="text-neutral-500">
                  {t("paidVia", { method: reservation.paymentMethod })}
                </span>
              )}
            </div>
            <ListingCard
              data={reservation.listing}
              reservation={reservation}
              actionId={reservation.id}
              onAction={onCancelClick}
              disabled={false}
              actionLabel={t("cancelReservation")}
              currentUser={currentUser}
            />
          </div>
        ))}
      </div>
    </Container>
  );
}

export default TripsClient;
