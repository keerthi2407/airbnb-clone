"use client";

import L from "leaflet";
import React, { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

import markerShadow from "leaflet/dist/images/marker-shadow.png";
import "leaflet/dist/leaflet.css";
import Flag from "react-world-flags";

const euphoriaPinSvg = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40"><defs><linearGradient id="pinGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#7B92C9"/><stop offset="100%" stop-color="#A77BCA"/></linearGradient></defs><path d="M14 1C6.82 1 1 6.82 1 14c0 9.75 13 24.5 13 24.5S27 23.75 27 14C27 6.82 21.18 1 14 1z" fill="url(#pinGrad)" stroke="#5E72A4" stroke-width="1.2"/><circle cx="14" cy="14" r="5.2" fill="#F7F6F3"/></svg>`
);
const euphoriaPinUrl = `data:image/svg+xml;charset=UTF-8,${euphoriaPinSvg}`;

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: euphoriaPinUrl,
  iconRetinaUrl: euphoriaPinUrl,
  shadowUrl: markerShadow.src,
  iconSize: [28, 40],
  iconAnchor: [14, 40],
  popupAnchor: [0, -36],
});

type Props = {
  center?: number[];
  locationValue?: string;
};

function RecenterMap({ center }: { center?: number[] }) {
  const map = useMap();

  useEffect(() => {
    if (center && center.length === 2) {
      map.flyTo(center as L.LatLngExpression, 6, {
        duration: 0.9,
      });
    } else {
      map.flyTo([51, -0.09], 2, {
        duration: 0.8,
      });
    }
  }, [center, map]);

  return null;
}

function Map({ center, locationValue }: Props) {
  return (
    <MapContainer
      center={(center as L.LatLngExpression) || [51, -0.09]}
      zoom={center ? 6 : 2}
      scrollWheelZoom={false}
      className="h-[35vh] rounded-lg"
    >
      <RecenterMap center={center} />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {locationValue ? (
        <>
          {center && (
            <Marker position={center as L.LatLngExpression}>
              <Popup>
                <div className="flex justify-center items-center animate-bounce">
                  <Flag code={locationValue} className="w-10" />
                </div>
              </Popup>
            </Marker>
          )}
        </>
      ) : (
        <>{center && <Marker position={center as L.LatLngExpression} />}</>
      )}
    </MapContainer>
  );
}

export default Map;
