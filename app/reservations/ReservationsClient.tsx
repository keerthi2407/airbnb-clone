"use client";

import { useTranslations } from "next-intl";
import { useAppLocale } from "@/components/IntlProvider";
import { SafeReservation, SafeUser } from "@/types";
import { useRouter } from "next/navigation";
import React, { useCallback, useMemo, useState } from "react";

import Avatar from "@/components/Avatar";
import Container from "@/components/Container";
import Heading from "@/components/Heading";
import ListingCard from "@/components/listing/ListingCard";
import CancelReservationModal from "@/components/models/CancelReservationModal";
import Link from "next/link";

type Props = {
  reservations: SafeReservation[];
  currentUser?: SafeUser | null;
};

function ReservationsClient({ reservations, currentUser }: Props) {
  const t = useTranslations("Pages");
  const locale = useAppLocale();
  const numLocale = locale === "hi" ? "hi-IN" : "en-IN";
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
      <CancelReservationModal
        reservation={cancellingReservation}
        onClose={() => setCancellingReservation(null)}
        onCancelled={() => router.refresh()}
      />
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
          <div key={reservation.id} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-silver bg-powder/25 px-3 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <Avatar
                  src={reservation.guest?.image}
                  userName={reservation.guest?.name || t("guestLabel")}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-neutral-900 truncate">
                    {t("bookedBy", {
                      name: reservation.guest?.name || t("guestLabel"),
                    })}
                  </p>
                  {reservation.guest?.email && (
                    <p className="text-[11px] text-neutral-500 truncate">
                      {reservation.guest.email}
                    </p>
                  )}
                </div>
              </div>
              {reservation.guest?.id && (
                <Link
                  href={`/messages?hostId=${reservation.guest.id}&hostName=${encodeURIComponent(
                    reservation.guest.name || "Guest"
                  )}`}
                  className="shrink-0 text-[11px] font-semibold text-neutral-800 hover:underline"
                >
                  {t("messageGuest")}
                </Link>
              )}
            </div>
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

export default ReservationsClient;
