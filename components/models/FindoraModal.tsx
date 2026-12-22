"use client";

import { useTranslations } from "next-intl";
import { useAppLocale } from "@/components/IntlProvider";
import useCountries from "@/hook/useCountries";
import useFindoraModal from "@/hook/useFindoraModal";
import {
  SUPPORTED_AMENITIES,
  SUPPORTED_PROPERTY_TYPES,
  SafeUser,
  StayMatchResult,
} from "@/types";
import axios from "axios";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { BiGlobe, BiRupee } from "react-icons/bi";
import { BsCheckLg, BsSliders, BsStars } from "react-icons/bs";
import { categories } from "../navbar/Categories";
import {
  FiHome,
  FiMapPin,
  FiMinus,
  FiPlus,
  FiUsers,
} from "react-icons/fi";
import { IoMdClose } from "react-icons/io";
import FindoraLogo from "../FindoraLogo";
import StayMatchCard from "../staymatch/StayMatchCard";

type Props = {
  currentUser?: SafeUser | null;
  availableCities?: string[];
};

const BUDGET_FLOOR = 0;
const BUDGET_CEILING = 35000;
const BUDGET_STEP = 500;

const POPULAR_CITIES = [
  "Goa",
  "Jaipur",
  "Manali",
  "Udaipur",
  "Rishikesh",
  "Varanasi",
  "Munnar",
  "Coorg",
  "Shimla",
  "Darjeeling",
];

function FindoraModal({ currentUser, availableCities = [] }: Props) {
  const t = useTranslations("Findora");
  const tCat = useTranslations("Categories");
  const locale = useAppLocale();
  const numLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const findoraModal = useFindoraModal();
  const formRef = useRef<HTMLFormElement>(null);
  const { getAll } = useCountries();

  const cityOptions = useMemo(() => {
    const merged = new Set<string>();
    availableCities.forEach((c) => {
      if (c && c.trim()) merged.add(c.trim());
    });
    POPULAR_CITIES.forEach((c) => merged.add(c));
    return Array.from(merged).sort((a, b) => a.localeCompare(b));
  }, [availableCities]);

  const countryOptions = useMemo(() => {
    return [...getAll()].sort((a, b) => a.label.localeCompare(b.label));
  }, [getAll]);

  const [destination, setDestination] = useState("");
  const [minBudget, setMinBudget] = useState<number>(2000);
  const [maxBudget, setMaxBudget] = useState<number>(15000);
  const [guestCount, setGuestCount] = useState<number>(2);
  const [propertyType, setPropertyType] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<StayMatchResult[]>([]);
  const [showForm, setShowForm] = useState(true);

  useEffect(() => {
    if (!findoraModal.isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        findoraModal.onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [findoraModal]);

  if (!findoraModal.isOpen) {
    return null;
  }

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity]
    );
  };

  const handleMinBudgetChange = (value: number) => {
    const clamped = Math.min(value, maxBudget - BUDGET_STEP);
    setMinBudget(Math.max(BUDGET_FLOOR, clamped));
  };

  const handleMaxBudgetChange = (value: number) => {
    const clamped = Math.max(value, minBudget + BUDGET_STEP);
    setMaxBudget(Math.min(BUDGET_CEILING, clamped));
  };

  const handleReset = () => {
    setDestination("");
    setMinBudget(2000);
    setMaxBudget(15000);
    setGuestCount(2);
    setPropertyType("");
    setSelectedCategory("All");
    setSelectedAmenities([]);
    setError(null);
    setHasSearched(false);
    setResults([]);
    setShowForm(true);
  };

  const handleEditPreferences = () => {
    setShowForm(true);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await axios.post<{ results: StayMatchResult[] }>(
        "/api/staymatch",
        {
          destination: destination.trim() || undefined,
          minBudget,
          maxBudget: maxBudget >= BUDGET_CEILING ? undefined : maxBudget,
          guestCount,
          propertyType: propertyType || undefined,
          category:
            selectedCategory && selectedCategory !== "All"
              ? selectedCategory
              : undefined,
          amenities: selectedAmenities,
        }
      );

      setResults(response.data.results || []);
      setHasSearched(true);
    } catch (err: any) {
      const message =
        err?.response?.data?.error ||
        "Unable to load Findora recommendations right now. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const minPercent =
    ((minBudget - BUDGET_FLOOR) / (BUDGET_CEILING - BUDGET_FLOOR)) * 100;
  const maxPercent =
    ((maxBudget - BUDGET_FLOOR) / (BUDGET_CEILING - BUDGET_FLOOR)) * 100;

  return (
    <div
      onClick={findoraModal.onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/45 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl bg-pearl shadow-xl border border-silver"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-silver bg-pearl/95 backdrop-blur px-6 py-4">
          <div className="flex items-center gap-3">
            <FindoraLogo size="md" />
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-neutral-900">
                {t("heading")}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-500">
                {t("subheading")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={findoraModal.onClose}
            aria-label="Close Findora"
            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition"
          >
            <IoMdClose size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-6 bg-gradient-to-b from-powder/25 via-pearl to-lilac/20">
          {hasSearched && !showForm && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleEditPreferences}
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-800 shadow-sm hover:bg-neutral-100 transition"
              >
                <BsSliders size={14} />
                <span>{t("modifyPreferences")}</span>
              </button>
            </div>
          )}

          {showForm && (
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="rounded-2xl border border-silver bg-pearl p-5 sm:p-6 shadow-sm"
            >
              {/* Categories Bar */}
              <div className="mb-5 pb-4 border-b border-silver/70">
                <div className="flex flex-row items-center gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => setSelectedCategory("All")}
                    className={`flex flex-col items-center justify-center gap-1.5 px-3 py-2 rounded-xl border-b-2 shrink-0 transition cursor-pointer ${
                      selectedCategory === "All"
                        ? "border-b-neutral-800 bg-powder/60 text-neutral-900"
                        : "border-transparent text-slate-muted hover:text-neutral-900 hover:bg-powder/35"
                    }`}
                  >
                    <BiGlobe size={22} />
                    <span className="font-medium text-xs">
                      {tCat("All.label")}
                    </span>
                  </button>
                  {categories.map((item) => {
                    const isSelected = selectedCategory === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        disabled={isLoading}
                        onClick={() =>
                          setSelectedCategory(
                            isSelected ? "All" : item.label
                          )
                        }
                        className={`flex flex-col items-center justify-center gap-1.5 px-3 py-2 rounded-xl border-b-2 shrink-0 transition cursor-pointer ${
                          isSelected
                            ? "border-b-neutral-800 bg-powder/60 text-neutral-900"
                            : "border-transparent text-slate-muted hover:text-neutral-900 hover:bg-powder/35"
                        }`}
                      >
                        <item.icon size={22} />
                        <span className="font-medium text-xs">
                          {tCat(`${item.label}.label`)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Destination / City Dropdown */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="findora-destination"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600"
                  >
                    <FiMapPin className="text-[#7B92C9]" size={14} />
                    <span>{t("destinationCity")}</span>
                  </label>
                  <select
                    id="findora-destination"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    disabled={isLoading}
                    className="w-full rounded-xl border border-silver bg-pearl px-3.5 py-2.5 text-sm font-medium text-neutral-900 focus:border-[#7B92C9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7B92C9]/20 transition disabled:opacity-60"
                  >
                    <option value="">{t("anywhereOption")}</option>
                    <optgroup label={t("popularDestinations")}>
                      {cityOptions.map((city) => (
                        <option key={`city-${city}`} value={city}>
                          {city}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={t("allCountries")}>
                      {countryOptions.map((country) => (
                        <option
                          key={`country-${country.value}`}
                          value={country.value}
                        >
                          {country.label}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* Single Dual-Range Budget Swipe Control */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600">
                      <BiRupee className="text-[#7B92C9]" size={15} />
                      <span>{t("budgetNight")}</span>
                    </label>
                    <span className="rounded-full bg-powder/70 px-2.5 py-0.5 text-xs font-bold text-neutral-800">
                      ₹{minBudget.toLocaleString(numLocale)} –{" "}
                      {maxBudget >= BUDGET_CEILING
                        ? `₹${BUDGET_CEILING.toLocaleString(numLocale)}+`
                        : `₹${maxBudget.toLocaleString(numLocale)}`}
                    </span>
                  </div>
                  <div className="flex flex-col justify-center rounded-xl border border-neutral-300 bg-neutral-50/50 px-3.5 py-2 h-[42px]">
                    <div className="relative h-5 flex items-center">
                      <div className="absolute left-0 right-0 h-1.5 rounded-full bg-neutral-200" />
                      <div
                        className="absolute h-1.5 rounded-full bg-gradient-to-r from-[#7B92C9] to-[#A77BCA]"
                        style={{
                          left: `${minPercent}%`,
                          right: `${100 - maxPercent}%`,
                        }}
                      />
                      <input
                        aria-label="Minimum budget"
                        type="range"
                        min={BUDGET_FLOOR}
                        max={BUDGET_CEILING}
                        step={BUDGET_STEP}
                        value={minBudget}
                        disabled={isLoading}
                        onChange={(e) =>
                          handleMinBudgetChange(Number(e.target.value))
                        }
                        className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#7B92C9] [&::-webkit-slider-thumb]:shadow cursor-pointer"
                      />
                      <input
                        aria-label="Maximum budget"
                        type="range"
                        min={BUDGET_FLOOR}
                        max={BUDGET_CEILING}
                        step={BUDGET_STEP}
                        value={maxBudget}
                        disabled={isLoading}
                        onChange={(e) =>
                          handleMaxBudgetChange(Number(e.target.value))
                        }
                        className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#A77BCA] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Guest Stepper */}
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600">
                    <FiUsers className="text-[#7B92C9]" size={14} />
                    <span>{t("guests")}</span>
                  </label>
                  <div className="flex items-center justify-between rounded-xl border border-neutral-300 bg-neutral-50/50 px-3 py-2 h-[42px]">
                    <button
                      type="button"
                      disabled={isLoading || guestCount <= 1}
                      onClick={() =>
                        setGuestCount((prev) => Math.max(1, prev - 1))
                      }
                      aria-label="Decrease guests"
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900 disabled:opacity-40 transition"
                    >
                      <FiMinus size={14} />
                    </button>
                    <span className="text-sm font-semibold text-neutral-900">
                      {t("guestCount", { count: guestCount })}
                    </span>
                    <button
                      type="button"
                      disabled={isLoading || guestCount >= 50}
                      onClick={() =>
                        setGuestCount((prev) => Math.min(50, prev + 1))
                      }
                      aria-label="Increase guests"
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900 disabled:opacity-40 transition"
                    >
                      <FiPlus size={14} />
                    </button>
                  </div>
                </div>

                {/* Property Type Dropdown */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="findora-property-type"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600"
                  >
                    <FiHome className="text-[#7B92C9]" size={14} />
                    <span>{t("propertyType")}</span>
                  </label>
                  <select
                    id="findora-property-type"
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    disabled={isLoading}
                    className="w-full rounded-xl border border-silver bg-pearl px-3.5 py-2.5 text-sm font-medium text-neutral-900 focus:border-[#7B92C9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7B92C9]/20 transition disabled:opacity-60"
                  >
                    <option value="">{t("anyPropertyType")}</option>
                    {SUPPORTED_PROPERTY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Amenities */}
              <div className="mt-5 pt-4 border-t border-neutral-100">
                <div className="text-xs font-semibold uppercase tracking-wide text-neutral-600 mb-2.5">
                  {t("amenities")}
                </div>
                <div className="flex flex-wrap gap-2">
                  {SUPPORTED_AMENITIES.map((amenity) => {
                    const active = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        disabled={isLoading}
                        onClick={() => toggleAmenity(amenity)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "border-slate-muted bg-powder text-neutral-900 shadow-sm"
                            : "border-silver bg-pearl text-neutral-700 hover:bg-powder/40"
                        } disabled:opacity-60`}
                      >
                        {active && <BsCheckLg size={11} />}
                        <span>{amenity}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-silver bg-lilac/40 px-4 py-2.5 text-sm text-neutral-800"
                >
                  {error}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-100 transition disabled:opacity-60"
                >
                  {t("reset")}
                </button>
                <div className="flex items-center gap-3">
                  {hasSearched && (
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="text-sm font-medium text-neutral-500 hover:text-neutral-800 transition"
                    >
                      {t("hideForm")}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-6 py-2.5 text-sm font-bold text-pearl shadow-sm hover:bg-neutral-800 transition disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    <BsStars size={15} />
                    <span>{isLoading ? t("searching") : t("findMyStay")}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((skeleton) => (
                <div
                  key={skeleton}
                  className="rounded-2xl border border-neutral-200 bg-white p-3 animate-pulse"
                >
                  <div className="aspect-square w-full rounded-xl bg-neutral-200" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-neutral-200" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-neutral-200" />
                  <div className="mt-3 h-12 w-full rounded-xl bg-neutral-100" />
                </div>
              ))}
            </div>
          )}

          {!isLoading && hasSearched && results.length === 0 && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
              <h3 className="text-base font-semibold text-neutral-900">
                {t("noMatchingTitle")}
              </h3>
              <p className="mt-1 text-sm text-neutral-500 max-w-md mx-auto">
                {t("noMatchingDesc")}
              </p>
              <button
                type="button"
                onClick={handleEditPreferences}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-neutral-900 px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 transition"
              >
                <BsSliders size={14} />
                <span>{t("modifyPreferences")}</span>
              </button>
            </div>
          )}

          {!isLoading && hasSearched && results.length > 0 && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-neutral-700">
                  {t("resultsCount", { count: results.length })}
                </p>
                <button
                  type="button"
                  onClick={handleEditPreferences}
                  className="text-sm font-semibold text-[#7B92C9] hover:text-[#A77BCA] transition"
                >
                  {t("modifyPreferences")}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {results.map((listing) => (
                  <StayMatchCard
                    key={listing.id}
                    data={listing}
                    currentUser={currentUser}
                    onSelect={findoraModal.onClose}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FindoraModal;
