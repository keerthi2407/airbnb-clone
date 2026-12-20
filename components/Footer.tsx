"use client";

import React from "react";
import ClientOnly from "./ClientOnly";
import FooterColumn from "@/components/FooterColumn";

type Props = {};

function Footer({}: Props) {
  const itemData = [
    ["ABOUT", "Newsroom", "Learn about new features", "Letter from our founders", "Careers", "Investors"],
    ["Support", "Help Center", "Guest Support", "Cancellation options", "Safety information", "Report a neighborhood concern"],
    ["Community", "Euphoria.org: disaster relief", "Support refugees", "Combating discrimination", "Community forum", "Invite friends"],
    ["Hosting", "Try hosting", "Host Support", "Explore hosting resources", "Safety information", "How to host responsibly"],
  ];

  const footerColumns = itemData.map((item, index) => (
    <FooterColumn key={item[0]} index={index} data={item} />
  ));

  return (
    <ClientOnly>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-y-10 px-8 md:px-32 py-14 border-t border-silver bg-gradient-to-b from-pearl via-powder/35 to-lilac/40 text-neutral-700">
        {footerColumns}
        <p className="text-sm text-slate-muted">India · ₹ INR</p>
      </div>
    </ClientOnly>
  );
}

export default Footer;
