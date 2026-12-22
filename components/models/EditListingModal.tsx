"use client";

import { useTranslations } from "next-intl";
import { safeListing } from "@/types";
import axios from "axios";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Heading from "../Heading";
import Counter from "../inputs/Counter";
import Input from "../inputs/Input";
import Modal from "./Modal";

type Props = {
  listing: safeListing | null;
  onClose: () => void;
};

function EditListingModal({ listing, onClose }: Props) {
  const t = useTranslations("Modals");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FieldValues>({
    defaultValues: {
      title: "",
      description: "",
      price: 1,
      guestCount: 1,
      roomCount: 1,
      bathroomCount: 1,
    },
  });

  useEffect(() => {
    if (listing) {
      reset({
        title: listing.title,
        description: listing.description,
        price: listing.price,
        guestCount: listing.guestCount,
        roomCount: listing.roomCount,
        bathroomCount: listing.bathroomCount,
      });
    }
  }, [listing, reset]);

  const guestCount = watch("guestCount");
  const roomCount = watch("roomCount");
  const bathroomCount = watch("bathroomCount");

  const onSubmit: SubmitHandler<FieldValues> = async (data) => {
    if (!listing) return;
    setIsLoading(true);
    try {
      await axios.patch(`/api/listings/${listing.id}`, data);
      toast.success(t("propertyUpdated"));
      router.refresh();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || t("updateFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  const bodyContent = (
    <div className="flex flex-col gap-5">
      <Heading title={t("editHeadingTitle")} subtitle={t("editHeadingSub")} />
      <Input
        id="title"
        label={t("titleLabel")}
        disabled={isLoading}
        register={register}
        errors={errors}
        required
      />
      <Input
        id="description"
        label={t("descriptionLabel")}
        disabled={isLoading}
        register={register}
        errors={errors}
        required
      />
      <Input
        id="price"
        label={t("pricePerNight")}
        type="number"
        formatPrice
        disabled={isLoading}
        register={register}
        errors={errors}
        required
      />
      <Counter
        title={t("guestsTitle")}
        subtitle={t("maxGuests")}
        value={guestCount}
        onChange={(val) => setValue("guestCount", val)}
      />
      <Counter
        title={t("roomsTitle")}
        subtitle={t("numBedrooms")}
        value={roomCount}
        onChange={(val) => setValue("roomCount", val)}
      />
      <Counter
        title={t("bathroomsTitle")}
        subtitle={t("numBathrooms")}
        value={bathroomCount}
        onChange={(val) => setValue("bathroomCount", val)}
      />
    </div>
  );

  return (
    <Modal
      isOpen={Boolean(listing)}
      onClose={onClose}
      onSubmit={handleSubmit(onSubmit)}
      actionLabel={isLoading ? t("saving") : t("saveChanges")}
      disabled={isLoading}
      title={t("editPropertyTitle")}
      body={bodyContent}
    />
  );
}

export default EditListingModal;
