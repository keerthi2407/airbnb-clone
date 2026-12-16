"use client";

import useCountries from "@/hook/useCountries";
import { safeListing } from "@/types";
import L from "leaflet";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import "leaflet/dist/leaflet.css";

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon.src,
  iconRetinaUrl: markerIcon2x.src,
  shadowUrl: markerShadow.src,
});

type Props = {
  listings: safeListing[];
};

function ListingsMap({ listings }: Props) {
  const router = useRouter();
  const { getByValue } = useCountries();

  const markers = useMemo(() => {
    return listings
      .map((listing) => {
        const country = getByValue(listing.locationValue);
        if (!country?.latlng) return null;
        return {
          listing,
          country,
          latlng: country.latlng as L.LatLngExpression,
        };
      })
      .filter(Boolean) as {
      listing: safeListing;
      country: NonNullable<ReturnType<typeof getByValue>>;
      latlng: L.LatLngExpression;
    }[];
  }, [listings, getByValue]);

  const center: L.LatLngExpression =
    markers.length > 0 ? markers[0].latlng : [20, 0];

  return (
    <div className="w-full h-[65vh] rounded-xl overflow-hidden border border-neutral-200">
      <MapContainer
        center={center}
        zoom={markers.length > 0 ? 3 : 2}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {markers.map(({ listing, country, latlng }) => (
          <Marker key={listing.id} position={latlng}>
            <Popup>
              <div
                onClick={() => router.push(`/listings/${listing.id}`)}
                className="w-48 cursor-pointer flex flex-col gap-1.5"
              >
                <div className="relative w-full h-28 rounded-lg overflow-hidden">
                  <Image
                    src={listing.imageSrc}
                    alt={listing.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="font-semibold text-sm truncate">
                  {listing.title}
                </div>
                <div className="text-xs text-neutral-500">
                  {country.region}, {country.label}
                </div>
                <div className="text-sm font-bold text-rose-500">
                  ₹{listing.price.toLocaleString("en-IN")}{" "}
                  <span className="font-normal text-neutral-600">/ night</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default ListingsMap;
