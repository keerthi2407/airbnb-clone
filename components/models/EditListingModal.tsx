"use client";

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
      toast.success("Property updated!");
      router.refresh();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Could not update property");
    } finally {
      setIsLoading(false);
    }
  };

  const bodyContent = (
    <div className="flex flex-col gap-5">
      <Heading title="Edit your property" subtitle="Update details & pricing" />
      <Input
        id="title"
        label="Title"
        disabled={isLoading}
        register={register}
        errors={errors}
        required
      />
      <Input
        id="description"
        label="Description"
        disabled={isLoading}
        register={register}
        errors={errors}
        required
      />
      <Input
        id="price"
        label="Price per night"
        type="number"
        formatPrice
        disabled={isLoading}
        register={register}
        errors={errors}
        required
      />
      <Counter
        title="Guests"
        subtitle="Maximum guests"
        value={guestCount}
        onChange={(val) => setValue("guestCount", val)}
      />
      <Counter
        title="Rooms"
        subtitle="Number of bedrooms"
        value={roomCount}
        onChange={(val) => setValue("roomCount", val)}
      />
      <Counter
        title="Bathrooms"
        subtitle="Number of bathrooms"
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
      actionLabel={isLoading ? "Saving..." : "Save changes"}
      disabled={isLoading}
      title="Edit property"
      body={bodyContent}
    />
  );
}

export default EditListingModal;
