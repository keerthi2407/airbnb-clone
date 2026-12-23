"use client";

import { useTranslations } from "next-intl";
import useRentModal from "@/hook/useRentModal";
import axios from "axios";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { toast } from "react-toastify";

import Heading from "../Heading";
import CategoryInput from "../inputs/CategoryInput";
import Counter from "../inputs/Counter";
import CountrySelect from "../inputs/CountrySelect";
import ImageUpload from "../inputs/ImageUpload";
import Input from "../inputs/Input";
import { categories } from "../navbar/Categories";
import Modal from "./Modal";

type Props = {};

enum STEPS {
  CATEGORY = 0,
  LOCATION = 1,
  INFO = 2,
  IMAGES = 3,
  DESCRIPTION = 4,
  PRICE = 5,
}

function RentModal({}: Props) {
  const t = useTranslations("Modals");
  const tCat = useTranslations("Categories");
  const tNav = useTranslations("Navbar");
  const tAuth = useTranslations("Auth");
  const router = useRouter();
  const rentModel = useRentModal();
  const [step, setStep] = useState(STEPS.CATEGORY);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<FieldValues>({
    defaultValues: {
      category: "",
      location: null,
      guestCount: 1,
      roomCount: 1,
      bathroomCount: 1,
      imageSrc: "",
      images: [],
      listingType: "Homes",
      price: 1,
      title: "",
      description: "",
    },
  });

  const category = watch("category");
  const location = watch("location");
  const guestCount = watch("guestCount");
  const roomCount = watch("roomCount");
  const bathroomCount = watch("bathroomCount");
  const imageSrc = watch("imageSrc");
  const images = watch("images");
  const listingType = watch("listingType");

  const Map = useMemo(
    () =>
      dynamic(() => import("../Map"), {
        ssr: false,
      }),
    []
  );

  const setCustomValue = (id: string, value: any) => {
    setValue(id, value, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  const onBack = () => {
    setStep((value) => value - 1);
  };

  const onNext = () => {
    setStep((value) => value + 1);
  };

  const onSubmit: SubmitHandler<FieldValues> = (data) => {
    if (step !== STEPS.PRICE) {
      return onNext();
    }

    setIsLoading(true);

    axios
      .post("/api/listings", data)
      .then(() => {
        toast.success(t("listingCreated"));
        reset();
        setStep(STEPS.CATEGORY);
        rentModel.onClose();
        router.push("/properties");
        router.refresh();
      })
      .catch((err: any) => {
        toast.error(err?.response?.data?.error || tAuth("somethingWrong"));
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const actionLabel = useMemo(() => {
    if (step === STEPS.PRICE) {
      return t("create");
    }

    return t("next");
  }, [step, t]);

  const secondActionLabel = useMemo(() => {
    if (step === STEPS.CATEGORY) {
      return undefined;
    }

    return t("back");
  }, [step, t]);

  let bodyContent = (
    <div className="flex flex-col gap-6">
      <div className="flex gap-2">
        {(
          [
            { value: "Homes", key: "homes" },
            { value: "Experiences", key: "experiences" },
            { value: "Services", key: "services" },
          ] as const
        ).map((type) => (
          <button
            key={type.value}
            type="button"
            onClick={() => setCustomValue("listingType", type.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
              listingType === type.value
                ? "bg-powder text-neutral-900 border-slate-muted"
                : "bg-pearl text-neutral-700 border-silver hover:bg-powder/30"
            }`}
          >
            {tNav(type.key)}
          </button>
        ))}
      </div>
      <Heading
        title={t("pickCategoryTitle")}
        subtitle={t("pickCategorySub")}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto scrollbar-thin scrollbar-thumb-[#8D91A8]">
        {categories.map((item, index) => (
          <div key={index} className="col-span-1">
            <CategoryInput
              onClick={(category) => setCustomValue("category", category)}
              selected={category === item.label}
              label={item.label}
              displayLabel={tCat(`${item.label}.label`)}
              icon={item.icon}
            />
          </div>
        ))}
      </div>
    </div>
  );

  if (step === STEPS.LOCATION) {
    bodyContent = (
      <div className="flex flex-col gap-8">
        <Heading
          title={t("whereLocatedTitle")}
          subtitle={t("whereLocatedSub")}
        />
        <CountrySelect
          value={location}
          onChange={(value) => setCustomValue("location", value)}
        />
        <Map center={location?.latlng} />
      </div>
    );
  }

  if (step === STEPS.INFO) {
    bodyContent = (
      <div className="flex flex-col gap-8">
        <Heading
          title={t("shareBasicsTitle")}
          subtitle={t("shareBasicsSub")}
        />
        <Counter
          title={t("guestsTitle")}
          subtitle={t("guestsAllowSub")}
          value={guestCount}
          onChange={(value) => setCustomValue("guestCount", value)}
        />
        <hr />
        <Counter
          title={t("roomsTitle")}
          subtitle={t("roomsHaveSub")}
          value={roomCount}
          onChange={(value) => setCustomValue("roomCount", value)}
        />
        <hr />
        <Counter
          title={t("bathroomsTitle")}
          subtitle={t("bathsHaveSub")}
          value={bathroomCount}
          onChange={(value) => setCustomValue("bathroomCount", value)}
        />
      </div>
    );
  }

  if (step === STEPS.IMAGES) {
    bodyContent = (
      <div className="flex flex-col gap-8">
        <Heading
          title={t("addPhotoTitle")}
          subtitle={t("addPhotoSub")}
        />
        <ImageUpload
          onChange={(value) => setCustomValue("imageSrc", value)}
          value={imageSrc}
          images={images}
          onChangeImages={(urls) => setCustomValue("images", urls)}
        />
      </div>
    );
  }

  if (step === STEPS.DESCRIPTION) {
    bodyContent = (
      <div className="flex flex-col gap-8">
        <Heading
          title={t("describePlaceTitle")}
          subtitle={t("describePlaceSub")}
        />
        <Input
          id="title"
          label={t("titleLabel")}
          disabled={isLoading}
          register={register}
          errors={errors}
          required
        />
        <hr />
        <Input
          id="description"
          label={t("descriptionLabel")}
          disabled={isLoading}
          register={register}
          errors={errors}
          required
        />
      </div>
    );
  }

  if (step == STEPS.PRICE) {
    bodyContent = (
      <div className="flex flex-col gap-8">
        <Heading
          title={t("setPriceTitle")}
          subtitle={t("setPriceSub")}
        />
        <Input
          id="price"
          label={t("priceLabel")}
          formatPrice
          type="number"
          disabled={isLoading}
          register={register}
          errors={errors}
          required
        />
      </div>
    );
  }

  return (
    <Modal
      disabled={isLoading}
      isOpen={rentModel.isOpen}
      title={t("hostTitle")}
      actionLabel={actionLabel}
      onSubmit={handleSubmit(onSubmit)}
      secondaryActionLabel={secondActionLabel}
      secondaryAction={step === STEPS.CATEGORY ? undefined : onBack}
      onClose={rentModel.onClose}
      body={bodyContent}
    />
  );
}

export default RentModal;
