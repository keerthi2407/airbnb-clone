"use client";

import useCountries from "@/hook/useCountries";
import {
  SUPPORTED_AMENITIES,
  SUPPORTED_PROPERTY_TYPES,
  SafeUser,
  StayMatchResult,
} from "@/types";
import axios from "axios";
import React, { useMemo, useRef, useState } from "react";
import {
  BsCheckLg,
  BsSliders,
  BsStars,
} from "react-icons/bs";
import {
  FiDollarSign,
  FiHome,
  FiMapPin,
  FiMinus,
  FiPlus,
  FiUsers,
} from "react-icons/fi";
import Container from "../Container";
import StayMatchCard from "./StayMatchCard";

type Props = {
  currentUser?: SafeUser | null;
  availableCities?: string[];
};

const BUDGET_FLOOR = 0;
const BUDGET_CEILING = 1000;
const BUDGET_STEP = 10;

const POPULAR_CITIES = [
  "Bali",
  "Paris",
  "London",
  "New York",
  "Tokyo",
  "Dubai",
  "Barcelona",
  "Rome",
  "Sydney",
  "Miami",
];

function StayMatchSection({ currentUser, availableCities = [] }: Props) {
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
  const [minBudget, setMinBudget] = useState<number>(50);
  const [maxBudget, setMaxBudget] = useState<number>(500);
  const [guestCount, setGuestCount] = useState<number>(2);
  const [propertyType, setPropertyType] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<StayMatchResult[]>([]);
  const [showForm, setShowForm] = useState(true);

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
    setMinBudget(50);
    setMaxBudget(500);
    setGuestCount(2);
    setPropertyType("");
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
    <section className="border-t border-neutral-200 bg-gradient-to-b from-rose-50/50 via-neutral-50/60 to-white py-14 mt-12">
      <Container>
        <div className="flex flex-col gap-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="inline-flex items-center gap-1.5 self-start rounded-full bg-rose-100/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-600">
                <BsStars size={13} />
                <span>Findora</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                Find Your Perfect Stay with Findora
              </h2>
              <p className="text-sm sm:text-base text-neutral-500">
                Tell us what you&apos;re looking for, and we&apos;ll find stays
                that match your preferences.
              </p>
            </div>
            {hasSearched && !showForm && (
              <button
                type="button"
                onClick={handleEditPreferences}
                className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 shadow-sm hover:bg-neutral-100 transition"
              >
                <BsSliders size={14} />
                <span>Edit Preferences</span>
              </button>
            )}
          </div>

          {showForm && (
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="rounded-3xl border border-neutral-200/90 bg-white p-6 sm:p-8 shadow-md shadow-neutral-200/50"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Destination / City Dropdown */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="findora-destination"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600"
                  >
                    <FiMapPin className="text-rose-500" size={14} />
                    <span>Destination / City</span>
                  </label>
                  <select
                    id="findora-destination"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    disabled={isLoading}
                    className="w-full rounded-xl border border-neutral-300 bg-neutral-50/50 px-3.5 py-3 text-sm font-medium text-neutral-900 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/15 transition disabled:opacity-60"
                  >
                    <option value="">Anywhere</option>
                    <optgroup label="Cities">
                      {cityOptions.map((city) => (
                        <option key={`city-${city}`} value={city}>
                          {city}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Countries">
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
                      <FiDollarSign className="text-rose-500" size={14} />
                      <span>Budget / Night</span>
                    </label>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-600">
                      ${minBudget} –{" "}
                      {maxBudget >= BUDGET_CEILING
                        ? `$${BUDGET_CEILING}+`
                        : `$${maxBudget}`}
                    </span>
                  </div>
                  <div className="flex flex-col justify-center rounded-xl border border-neutral-300 bg-neutral-50/50 px-3.5 py-2.5 h-[46px]">
                    <div className="relative h-5 flex items-center">
                      <div className="absolute left-0 right-0 h-1.5 rounded-full bg-neutral-200" />
                      <div
                        className="absolute h-1.5 rounded-full bg-rose-500"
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
                        className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-rose-500 [&::-webkit-slider-thumb]:shadow cursor-pointer"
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
                        className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-rose-500 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Guest Stepper */}
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-600">
                    <FiUsers className="text-rose-500" size={14} />
                    <span>Guests</span>
                  </label>
                  <div className="flex items-center justify-between rounded-xl border border-neutral-300 bg-neutral-50/50 px-3 py-2 h-[46px]">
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
                      {guestCount} {guestCount === 1 ? "Guest" : "Guests"}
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
                    <FiHome className="text-rose-500" size={14} />
                    <span>Property Type</span>
                  </label>
                  <select
                    id="findora-property-type"
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    disabled={isLoading}
                    className="w-full rounded-xl border border-neutral-300 bg-neutral-50/50 px-3.5 py-3 text-sm font-medium text-neutral-900 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/15 transition disabled:opacity-60"
                  >
                    <option value="">Any property type</option>
                    {SUPPORTED_PROPERTY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Amenities */}
              <div className="mt-6 pt-5 border-t border-neutral-100">
                <div className="text-xs font-semibold uppercase tracking-wide text-neutral-600 mb-3">
                  Amenities
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {SUPPORTED_AMENITIES.map((amenity) => {
                    const active = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        disabled={isLoading}
                        onClick={() => toggleAmenity(amenity)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                          active
                            ? "border-rose-500 bg-rose-500 text-white shadow-sm"
                            : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400 hover:bg-white"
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
                  className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                >
                  {error}
                </div>
              )}

              <div className="mt-6 pt-5 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-100 transition disabled:opacity-60"
                >
                  Reset
                </button>
                <div className="flex items-center gap-3">
                  {hasSearched && (
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="text-sm font-medium text-neutral-500 hover:text-neutral-800 transition"
                    >
                      Hide form
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-rose-600 transition disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    <BsStars size={15} />
                    <span>{isLoading ? "Finding stays..." : "Find My Stay"}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((skeleton) => (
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
            <div className="rounded-3xl border border-neutral-200 bg-white p-10 text-center shadow-sm">
              <h3 className="text-lg font-semibold text-neutral-900">
                No matching stays found
              </h3>
              <p className="mt-1.5 text-sm text-neutral-500 max-w-md mx-auto">
                No properties currently satisfy all of your selected filters. Try
                widening your budget range, removing some amenities, or choosing
                another destination.
              </p>
              <button
                type="button"
                onClick={handleEditPreferences}
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-neutral-900 px-5 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 transition"
              >
                <BsSliders size={14} />
                <span>Modify Preferences</span>
              </button>
            </div>
          )}

          {!isLoading && hasSearched && results.length > 0 && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-neutral-700">
                  Found{" "}
                  <span className="font-bold text-neutral-900">
                    {results.length}
                  </span>{" "}
                  {results.length === 1 ? "stay" : "stays"} ranked by Findora
                  score
                </p>
                <button
                  type="button"
                  onClick={handleEditPreferences}
                  className="text-sm font-semibold text-rose-500 hover:text-rose-600 transition"
                >
                  Adjust preferences
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {results.map((listing) => (
                  <StayMatchCard
                    key={listing.id}
                    data={listing}
                    currentUser={currentUser}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export default StayMatchSection;
