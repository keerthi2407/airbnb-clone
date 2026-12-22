"use client";

import { useTranslations } from "next-intl";
import { useAppLocale } from "@/components/IntlProvider";
import { SafeReservation, SafeUser } from "@/types";
import axios from "axios";
import { useRouter } from "next/navigation";
import React, { useCallback, useMemo, useState } from "react";
import { toast } from "react-toastify";

import Container from "@/components/Container";
import Heading from "@/components/Heading";
import ListingCard from "@/components/listing/ListingCard";

type Props = {
  reservations: SafeReservation[];
  currentUser?: SafeUser | null;
};

function ReservationsClient({ reservations, currentUser }: Props) {
  const t = useTranslations("Pages");
  const locale = useAppLocale();
  const numLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const router = useRouter();
  const [deletingId, setDeletingId] = useState("");

  const onCancel = useCallback(
    (id: string) => {
      setDeletingId(id);

      axios
        .delete(`/api/reservations/${id}`)
        .then(() => {
          toast.info(t("reservationCancelled"));
          router.refresh();
        })
        .catch((error) => {
          toast.error(error?.response?.data?.error);
        })
        .finally(() => {
          setDeletingId("");
        });
    },
    [router]
  );

  const stats = useMemo(() => {
    const totalEarnings = reservations.reduce(
      (sum, r) => sum + (r.totalPrice || 0),
      0
    );
    const upcomingCount = reservations.filter(
      (r) => new Date(r.startDate) >= new Date()
    ).length;
    const avgBooking =
      reservations.length > 0
        ? Math.round(totalEarnings / reservations.length)
        : 0;

    return {
      totalEarnings,
      totalBookings: reservations.length,
      upcomingCount,
      avgBooking,
    };
  }, [reservations]);

  return (
    <Container>
      <Heading
        title={t("reservationsTitle")}
        subtitle={t("reservationsSubtitle")}
      />
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="border border-silver rounded-2xl p-4 bg-pearl shadow-sm">
          <p className="text-xs text-slate-muted font-medium">
            {t("totalEarnings")}
          </p>
          <p className="text-2xl font-bold text-neutral-900 mt-1">
            ₹{stats.totalEarnings.toLocaleString(numLocale)}
          </p>
        </div>
        <div className="border border-silver rounded-2xl p-4 bg-powder/35 shadow-sm">
          <p className="text-xs text-slate-muted font-medium">
            {t("totalBookings")}
          </p>
          <p className="text-2xl font-bold text-neutral-900 mt-1">
            {stats.totalBookings}
          </p>
        </div>
        <div className="border border-silver rounded-2xl p-4 bg-lilac/35 shadow-sm">
          <p className="text-xs text-slate-muted font-medium">
            {t("upcomingCheckins")}
          </p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {stats.upcomingCount}
          </p>
        </div>
        <div className="border border-silver rounded-2xl p-4 bg-pearl shadow-sm">
          <p className="text-xs text-slate-muted font-medium">
            {t("avgBookingValue")}
          </p>
          <p className="text-2xl font-bold text-neutral-900 mt-1">
            ₹{stats.avgBooking.toLocaleString(numLocale)}
          </p>
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
        {reservations.map((reservation) => (
          <ListingCard
            key={reservation.id}
            data={reservation.listing}
            reservation={reservation}
            actionId={reservation.id}
            onAction={onCancel}
            disabled={deletingId === reservation.id}
            actionLabel={t("cancelReservation")}
            currentUser={currentUser}
          />
        ))}
      </div>
    </Container>
  );
}

export default ReservationsClient;
