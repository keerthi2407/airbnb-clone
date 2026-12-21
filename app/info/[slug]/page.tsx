import Container from "@/components/Container";
import HelpCenterClient from "@/components/HelpCenterClient";
import Link from "next/link";

interface InfoPageData {
  category: string;
  title: string;
  subtitle: string;
  sections: { heading: string; body: string }[];
  ctaLabel: string;
  ctaHref: string;
}

const INFO_PAGES: Record<string, InfoPageData> = {
  "learn-about-new-features": {
    category: "EUPHORIA",
    title: "What's New on Euphoria",
    subtitle: "Explore the latest features built into Euphoria.",
    sections: [
      {
        heading: "Homes, Experiences, Services & Findora",
        body: "Filter between Homes, Experiences, and Services from the top bar, or use Findora and the AI Travel Assistant to match stays to your budget and preferences.",
      },
      {
        heading: "Multi-Photo Galleries, Wishlists & Checkout",
        body: "Browse 5-photo listing galleries, organize saved stays into custom Wishlist collections, and review itemized INR (₹) pricing with service fee and GST before confirming.",
      },
    ],
    ctaLabel: "Explore stays",
    ctaHref: "/",
  },
  "guest-support": {
    category: "SUPPORT",
    title: "Guest Support",
    subtitle: "Help with reservations, check-ins, and contacting your host.",
    sections: [
      {
        heading: "Managing Your Bookings",
        body: "View confirmed bookings, payment methods, and check-in dates anytime in My Trips. You can cancel a reservation directly from My Trips to release the dates immediately.",
      },
      {
        heading: "Message Your Host Directly",
        body: "Click 'Message Host' on any listing page or open your Messages inbox to ask about check-in instructions, amenities, or local recommendations.",
      },
    ],
    ctaLabel: "Open Messages",
    ctaHref: "/messages",
  },
  "cancellation-options": {
    category: "SUPPORT",
    title: "Cancellation Options",
    subtitle: "Clear booking management and itemized pricing.",
    sections: [
      {
        heading: "Cancel Directly from My Trips",
        body: "Plans changed? Go to My Trips and click 'Cancel reservation' on any active booking to remove it and free up the dates immediately.",
      },
      {
        heading: "Itemized Pricing Before Checkout",
        body: "Before confirming a booking, the Checkout modal itemizes your nightly rate × nights, 10% Euphoria service fee, and 12% GST in INR (₹).",
      },
    ],
    ctaLabel: "Manage My Trips",
    ctaHref: "/trips",
  },
  "safety-information": {
    category: "SUPPORT",
    title: "Safety Information",
    subtitle: "Keeping guests, hosts, and properties safe.",
    sections: [
      {
        heading: "Verified Accounts & Guest Reviews",
        body: "Users sign in via authenticated accounts, and verified guests can leave 1–5 star ratings and reviews on listing pages.",
      },
      {
        heading: "Property Safety Essentials",
        body: "Listings highlight key safety amenities such as security cameras and fire extinguishers, and hosts should keep emergency details clear for guests.",
      },
    ],
    ctaLabel: "Browse verified stays",
    ctaHref: "/",
  },
  "community-forum": {
    category: "EUPHORIA",
    title: "Community & Reviews",
    subtitle: "Connect through honest reviews and direct messaging.",
    sections: [
      {
        heading: "Share Your Stay Experience",
        body: "Leave star ratings and written reviews on any listing page to help future travelers choose the right stay.",
      },
      {
        heading: "Direct Host-Guest Chat",
        body: "Use the Messages inbox to coordinate check-ins, special requests, and local tips directly with hosts.",
      },
    ],
    ctaLabel: "Open Messages",
    ctaHref: "/messages",
  },
  "report-a-neighborhood-concern": {
    category: "EUPHORIA",
    title: "Report a Concern",
    subtitle: "Help keep stays respectful and accurate.",
    sections: [
      {
        heading: "Contact Support or Your Host",
        body: "If you experience an issue with a booking or listing, message the host directly or submit a support ticket in the Help Center.",
      },
    ],
    ctaLabel: "Go to Help Center",
    ctaHref: "/info/help-center",
  },
  "try-hosting": {
    category: "HOSTING",
    title: "Try Hosting on Euphoria",
    subtitle: "List your home, experience, or service in minutes.",
    sections: [
      {
        heading: "Create a Listing",
        body: "Click 'Host on Euphoria' in the top navigation bar to select Homes, Experiences, or Services, choose a category, pin your location, upload up to 5 photos, and set your nightly INR (₹) price.",
      },
      {
        heading: "Full Host Control",
        body: "Edit your listing details anytime in My Properties and track bookings and earnings in My Reservations.",
      },
    ],
    ctaLabel: "Go to My Properties",
    ctaHref: "/properties",
  },
  "host-support": {
    category: "HOSTING",
    title: "Host Support",
    subtitle: "Tools to manage your listings and bookings.",
    sections: [
      {
        heading: "Edit or Remove Properties",
        body: "Visit My Properties to update your listing's title, description, price, or guest/room counts, or delete a property.",
      },
      {
        heading: "Host Earnings & Analytics",
        body: "Open My Reservations to view Total Earnings (₹), Total Bookings, Upcoming Check-ins, and Average Booking Value.",
      },
    ],
    ctaLabel: "Open Host Analytics",
    ctaHref: "/reservations",
  },
  "explore-hosting-resources": {
    category: "HOSTING",
    title: "Hosting Resources",
    subtitle: "Best practices for higher bookings and great reviews.",
    sections: [
      {
        heading: "Upload Multiple Clear Photos",
        body: "Listings with 3–5 photos automatically display a 5-photo collage grid on their listing page and a hover image slider on cards.",
      },
      {
        heading: "Respond Promptly in Messages",
        body: "Quick replies to guest inquiries in Messages help convert interest into confirmed reservations.",
      },
    ],
    ctaLabel: "Manage Properties",
    ctaHref: "/properties",
  },
  "how-to-host-responsibly": {
    category: "HOSTING",
    title: "How to Host Responsibly",
    subtitle: "Guidelines for accurate listings and smooth stays.",
    sections: [
      {
        heading: "Accurate Details & Capacity",
        body: "Keep your guest, bedroom, and bathroom counts, pricing, and location accurate so guests know exactly what to expect.",
      },
    ],
    ctaLabel: "Go to My Properties",
    ctaHref: "/properties",
  },
};

export default function InfoPage({ params }: { params: { slug: string } }) {
  if (params.slug === "help-center") {
    return (
      <Container>
        <HelpCenterClient />
      </Container>
    );
  }

  const page = INFO_PAGES[params.slug] || {
    category: "EUPHORIA",
    title: params.slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    subtitle: "Information and resources from Euphoria.",
    sections: [
      {
        heading: "Explore Euphoria",
        body: "Discover unique stays, experiences, and local services across India and around the world.",
      },
    ],
    ctaLabel: "Back to Home",
    ctaHref: "/",
  };

  return (
    <Container>
      <div className="max-w-3xl mx-auto pt-10 pb-16 flex flex-col gap-8">
        <div>
          <span className="text-xs font-bold tracking-wider uppercase text-rose-500">
            {page.category}
          </span>
          <h1 className="text-3xl font-bold text-neutral-900 mt-1">
            {page.title}
          </h1>
          <p className="text-neutral-500 mt-2 text-base">{page.subtitle}</p>
        </div>

        <div className="flex flex-col gap-6">
          {page.sections.map((sec, idx) => (
            <div
              key={idx}
              className="border border-neutral-200 rounded-2xl p-6 bg-white shadow-sm"
            >
              <h2 className="text-lg font-semibold text-neutral-900">
                {sec.heading}
              </h2>
              <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 pt-2">
          <Link
            href={page.ctaHref}
            className="px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition"
          >
            {page.ctaLabel}
          </Link>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full border border-neutral-300 hover:border-black text-neutral-800 text-sm font-semibold transition"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </Container>
  );
}
