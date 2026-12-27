"use client";

import { useTranslations } from "next-intl";
import useLoginModel from "@/hook/useLoginModal";
import { SafeReservation, SafeReview, SafeUser, safeListing } from "@/types";
import axios from "axios";
import { differenceInCalendarDays, eachDayOfInterval } from "date-fns";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Range } from "react-date-range";
import { toast } from "react-toastify";

import Container from "./Container";
import ListingHead from "./listing/ListingHead";
import ListingInfo from "./listing/ListingInfo";
import ListingReservation from "./listing/ListingReservation";
import ListingReviews from "./listing/ListingReviews";
import CheckoutModal from "./models/CheckoutModal";
import { categories } from "./navbar/Categories";

const initialDateRange = {
  startDate: new Date(),
  endDate: new Date(),
  key: "selection",
};

type Props = {
  reservations?: SafeReservation[];
  reviews?: SafeReview[];
  listing: safeListing & {
    user: SafeUser;
  };
  currentUser?: SafeUser | null;
};

function ListingClient({
  reservations = [],
  reviews = [],
  listing,
  currentUser,
}: Props) {
  const t = useTranslations("Reservation");
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginModal = useLoginModel();

  const paramStartDate = searchParams?.get("startDate");
  const paramEndDate = searchParams?.get("endDate");
  const paramGuestCount = searchParams?.get("guestCount");
  const requestedGuestCount = paramGuestCount
    ? Number(paramGuestCount)
    : undefined;

  const disableDates = useMemo(() => {
    let dates: Date[] = [];

    reservations.forEach((reservation) => {
      const range = eachDayOfInterval({
        start: new Date(reservation.startDate),
        end: new Date(reservation.endDate),
      });

      dates = [...dates, ...range];
    });

    return dates;
  }, [reservations]);

  const [isLoading, setIsLoading] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [totalPrice, setTotalPrice] = useState(listing.price);
  const [dateRange, setDateRange] = useState<Range>(() => {
    if (paramStartDate && paramEndDate) {
      const start = new Date(paramStartDate);
      const end = new Date(paramEndDate);
      if (
        !Number.isNaN(start.getTime()) &&
        !Number.isNaN(end.getTime()) &&
        end >= start
      ) {
        return { startDate: start, endDate: end, key: "selection" };
      }
    }
    return initialDateRange;
  });

  const onReserveClick = useCallback(() => {
    if (!currentUser) {
      return loginModal.onOpen();
    }
    setIsCheckoutOpen(true);
  }, [currentUser, loginModal]);

  const onConfirmReservation = useCallback(
    (paymentMethod: string) => {
      if (!currentUser) {
        return loginModal.onOpen();
      }

      setIsLoading(true);

      axios
        .post("/api/reservations", {
          totalPrice,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          listingId: listing?.id,
          paymentMethod,
          guestCount:
            requestedGuestCount && !Number.isNaN(requestedGuestCount)
              ? requestedGuestCount
              : undefined,
        })
        .then(() => {
          toast.success(t("bookingConfirmed"));
          setIsCheckoutOpen(false);
          setDateRange(initialDateRange);
          router.push("/trips");
          router.refresh();
        })
        .catch((error: any) => {
          toast.error(
            error?.response?.data?.error || t("bookingFailed")
          );
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [totalPrice, dateRange, listing?.id, router, currentUser, loginModal]
  );

  useEffect(() => {
    if (dateRange.startDate && dateRange.endDate) {
      const dayCount = differenceInCalendarDays(
        dateRange.endDate,
        dateRange.startDate
      );

      if (dayCount && listing.price) {
        setTotalPrice(dayCount * listing.price);
      } else {
        setTotalPrice(listing.price);
      }
    }
  }, [dateRange, listing.price]);

  const category = useMemo(() => {
    return categories.find((item) => item.label === listing.category);
  }, [listing.category]);

  return (
    <Container>
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onConfirm={onConfirmReservation}
        isLoading={isLoading}
        listingTitle={listing.title}
        listingImage={listing.imageSrc}
        pricePerNight={listing.price}
        dateRange={dateRange}
      />
      <div className="max-w-screen-lg mx-auto">
        <div className="flex flex-col gap-6">
          <ListingHead
            title={listing.title}
            imageSrc={listing.imageSrc}
            images={listing.images || listing.imageGallery}
            locationValue={listing.locationValue}
            id={listing.id}
            currentUser={currentUser}
          />
          <div className="grid grid-cols-1 md:grid-cols-7 md:gap-10 mt-6">
            <ListingInfo
              listingId={listing.id}
              listingTitle={listing.title}
              user={listing.user}
              category={category}
              description={listing.description}
              roomCount={listing.roomCount}
              guestCount={listing.guestCount}
              bathroomCount={listing.bathroomCount}
              locationValue={listing.locationValue}
            />
            <div className="order-first mb-10 md:order-last md:col-span-3">
              <ListingReservation
                price={listing.price}
                totalPrice={totalPrice}
                onChangeDate={(value) => setDateRange(value)}
                dateRange={dateRange}
                onSubmit={onReserveClick}
                disabled={isLoading}
                disabledDates={disableDates}
              />
            </div>
          </div>
          <ListingReviews
            listingId={listing.id}
            reviews={reviews}
            currentUser={currentUser}
          />
        </div>
      </div>
    </Container>
  );
}

export default ListingClient;
