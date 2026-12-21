"use client";

import React from "react";
import ClientOnly from "./ClientOnly";
import FooterColumn from "@/components/FooterColumn";

type Props = {};

function Footer({}: Props) {
  const itemData = [
    ["Support", "Help Center", "Guest Support", "Cancellation options", "Safety information"],
    ["Hosting", "Try hosting", "Host Support", "Explore hosting resources", "How to host responsibly"],
    ["Euphoria", "Learn about new features", "Community forum", "Report a neighborhood concern"],
  ];

  const footerColumns = itemData.map((item, index) => (
    <FooterColumn key={item[0]} index={index} data={item} />
  ));

  return (
    <ClientOnly>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-y-10 px-8 md:px-32 py-14 border-t border-silver bg-gradient-to-b from-pearl via-powder/35 to-lilac/40 text-neutral-700">
        {footerColumns}
      </div>
    </ClientOnly>
  );
}

export default Footer;
