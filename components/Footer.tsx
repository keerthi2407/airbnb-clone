"use client";

import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import ClientOnly from "./ClientOnly";
import FooterColumn from "@/components/FooterColumn";

type Props = {};

function Footer({}: Props) {
  const [country, setCountry] = useState("United States");

  const itemData = [
    ["ABOUT", "Newsroom", "Learn about new features", "Letter from our founders", "Careers", "Investors"],
    ["Support", "Help Center", "Guest Support", "Cancellation options", "Safety information", "Report a neighborhood concern"],
    ["Community", "Euphoria.org: disaster relief", "Support refugees", "Combating discrimination", "Community forum", "Invite friends"],
    ["Hosting", "Try hosting", "Host Support", "Explore hosting resources", "Safety information", "How to host responsibly"],
  ];

  useEffect(() => {
    const lookupKey = process.env.NEXT_PUBLIC_LOOKUP_KEY;
    if (!lookupKey) return;

    fetch(`https://extreme-ip-lookup.com/json/?key=${lookupKey}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.country) {
          setCountry(data.country);
        }
      })
      .catch(() => {
        // Keep default country if lookup fails
      });
  }, []);

  const footerColumns = itemData.map((item, index) => (
    <FooterColumn key={item[0]} index={index} data={item} />
  ));

  return (
    <ClientOnly>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-y-10 px-32 py-14 bg-gray-100 text-gray-600">
        {footerColumns}
        <p className="text-sm">{country}</p>
      </div>
    </ClientOnly>
  );
}

export default Footer;
