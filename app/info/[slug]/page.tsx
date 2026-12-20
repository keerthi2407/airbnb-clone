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
  newsroom: {
    category: "ABOUT",
    title: "Euphoria Newsroom",
    subtitle: "Latest stories, travel trends, and platform updates from Euphoria.",
    sections: [
      {
        heading: "Expanding Curated Stays Across India & the World",
        body: "Euphoria now connects travelers with unique cabins, villas, heritage homes, experiences, and local services across India and 15+ international destinations—all priced transparently in INR (₹).",
      },
      {
        heading: "Introducing Findora & AI Travel Assistant",
        body: "Our smart stay-matching and travel assistant tools help guests discover tailored properties by budget, destination, and amenities in seconds.",
      },
    ],
    ctaLabel: "Explore stays",
    ctaHref: "/",
  },
  "learn-about-new-features": {
    category: "ABOUT",
    title: "New Features on Euphoria",
    subtitle: "Discover what's new to make booking and hosting effortless.",
    sections: [
      {
        heading: "Homes, Experiences & Services",
        body: "Browse stays alongside guided local treks, workshops, private chefs, and wellness services—all from the top navigation bar.",
      },
      {
        heading: "Interactive Map View, Wishlists & Checkout",
        body: "Toggle between list and map views, organize favorites into custom trip collections, and complete bookings with transparent fee and GST breakdowns.",
      },
    ],
    ctaLabel: "Try it on Home",
    ctaHref: "/",
  },
  "letter-from-our-founders": {
    category: "ABOUT",
    title: "Letter from Our Founders",
    subtitle: "Building a warmer, more transparent way to travel and host.",
    sections: [
      {
        heading: "Belong Anywhere, Effortlessly",
        body: "When we started Euphoria, our goal was simple: make every stay—from a Himalayan treehouse to a coastal villa—feel personal, trustworthy, and easy to book.",
      },
      {
        heading: "Powered by Community",
        body: "Every review, message, and hosted property helps shape a community built on mutual respect, hospitality, and shared discovery.",
      },
    ],
    ctaLabel: "Browse destinations",
    ctaHref: "/",
  },
  careers: {
    category: "ABOUT",
    title: "Careers at Euphoria",
    subtitle: "Join us in reimagining how people explore and host around the world.",
    sections: [
      {
        heading: "Engineering, Design & Hospitality",
        body: "We're a team of builders, designers, and travelers passionate about crafting fast, reliable web experiences with Next.js, Supabase, and modern AI.",
      },
      {
        heading: "Remote-First Culture",
        body: "Work from anywhere with flexible hours, annual travel credits, and collaborative product sprints.",
      },
    ],
    ctaLabel: "Explore Euphoria",
    ctaHref: "/",
  },
  investors: {
    category: "ABOUT",
    title: "Investor Relations",
    subtitle: "Growth metrics, governance, and long-term vision.",
    sections: [
      {
        heading: "Sustainable Marketplace Growth",
        body: "Euphoria focuses on high-trust guest bookings, verified host tools, and expanding domestic & international travel inventory.",
      },
      {
        heading: "Transparency & Governance",
        body: "We are committed to clear financial reporting, data security, and responsible marketplace practices.",
      },
    ],
    ctaLabel: "Back to Home",
    ctaHref: "/",
  },
  "help-center": {
    category: "SUPPORT",
    title: "Euphoria Help Center",
    subtitle: "Answers to common questions about bookings, payments, and hosting.",
    sections: [
      {
        heading: "Managing Reservations",
        body: "Visit My Trips to view booking confirmations, payment methods, or cancel an upcoming reservation anytime before check-in.",
      },
      {
        heading: "Contacting Your Host",
        body: "Use the Message Host button on any listing page or open your Messages inbox to ask about check-in times, directions, or amenities.",
      },
    ],
    ctaLabel: "View My Trips",
    ctaHref: "/trips",
  },
  "guest-support": {
    category: "SUPPORT",
    title: "Guest Support",
    subtitle: "24/7 assistance for your stays, check-ins, and experiences.",
    sections: [
      {
        heading: "AirCover Protection",
        body: "Every booking includes protection against host cancellations, listing inaccuracies, and check-in issues.",
      },
      {
        heading: "Direct Host Communication",
        body: "Need help during your stay? Message your host directly from your Messages inbox for the fastest response.",
      },
    ],
    ctaLabel: "Open Messages",
    ctaHref: "/messages",
  },
  "cancellation-options": {
    category: "SUPPORT",
    title: "Cancellation Options",
    subtitle: "Flexible plans designed around changing travel schedules.",
    sections: [
      {
        heading: "Cancel Directly from My Trips",
        body: "Plans changed? Go to My Trips and click Cancel reservation on any active booking to release your dates immediately.",
      },
      {
        heading: "Transparent Refunds",
        body: "All nightly rates, service fees, and taxes are itemized before you confirm payment so there are never any surprises.",
      },
    ],
    ctaLabel: "Manage My Trips",
    ctaHref: "/trips",
  },
  "safety-information": {
    category: "SUPPORT & HOSTING",
    title: "Safety Information",
    subtitle: "Keeping guests, hosts, and neighborhoods safe on every stay.",
    sections: [
      {
        heading: "Verified Accounts & Reviews",
        body: "Guest reviews, host profiles, and authenticated accounts help ensure every stay meets community standards.",
      },
      {
        heading: "Property Safety Essentials",
        body: "Hosts are encouraged to provide smoke detectors, fire extinguishers, first-aid kits, and clear emergency contact details.",
      },
    ],
    ctaLabel: "Explore verified stays",
    ctaHref: "/",
  },
  "report-a-neighborhood-concern": {
    category: "SUPPORT",
    title: "Report a Neighborhood Concern",
    subtitle: "Help us keep local communities respectful and welcoming.",
    sections: [
      {
        heading: "Community Standards",
        body: "We take noise, parking, and neighborhood safety seriously. Guests and hosts are expected to follow house rules and local regulations.",
      },
      {
        heading: "Submit Feedback",
        body: "If you notice an issue with a listing or stay, reach out through Messages or leave an honest review after your stay.",
      },
    ],
    ctaLabel: "Open Messages",
    ctaHref: "/messages",
  },
  "euphoria-org-disaster-relief": {
    category: "COMMUNITY",
    title: "Euphoria.org: Disaster Relief",
    subtitle: "Connecting displaced families and relief workers with temporary housing.",
    sections: [
      {
        heading: "Emergency Stays",
        body: "During natural disasters and crises, Euphoria partners with volunteer hosts to offer free or subsidized temporary shelter.",
      },
      {
        heading: "How You Can Help",
        body: "Hosts can list spare rooms or properties on Euphoria to support community relief efforts when needed.",
      },
    ],
    ctaLabel: "Host on Euphoria",
    ctaHref: "/properties",
  },
  "support-refugees": {
    category: "COMMUNITY",
    title: "Support Refugees",
    subtitle: "Providing safe, welcoming spaces for people rebuilding their lives.",
    sections: [
      {
        heading: "Temporary Housing Initiative",
        body: "Together with local nonprofits and generous hosts, we help provide short-term stays for newcomers transitioning into permanent homes.",
      },
    ],
    ctaLabel: "Explore Community",
    ctaHref: "/",
  },
  "combating-discrimination": {
    category: "COMMUNITY",
    title: "Combating Discrimination",
    subtitle: "Everyone belongs on Euphoria—without bias or exclusion.",
    sections: [
      {
        heading: "Our Nondiscrimination Commitment",
        body: "Every member of the Euphoria community agrees to treat all guests and hosts with respect regardless of race, religion, nationality, gender, or background.",
      },
    ],
    ctaLabel: "Back to Home",
    ctaHref: "/",
  },
  "community-forum": {
    category: "COMMUNITY",
    title: "Community Forum",
    subtitle: "Connect with fellow travelers and hosts across India and beyond.",
    sections: [
      {
        heading: "Share Tips & Recommendations",
        body: "Read verified guest reviews on listing pages or message hosts directly to learn about hidden local gems and travel tips.",
      },
    ],
    ctaLabel: "Open Messages",
    ctaHref: "/messages",
  },
  "invite-friends": {
    category: "COMMUNITY",
    title: "Invite Friends to Euphoria",
    subtitle: "Share your favorite stays and plan trips together.",
    sections: [
      {
        heading: "Share Any Listing in One Click",
        body: "Use the Share button on any listing page to copy the link and send it to friends and family, or organize group stays in your Wishlists.",
      },
    ],
    ctaLabel: "View Wishlists",
    ctaHref: "/favorites",
  },
  "try-hosting": {
    category: "HOSTING",
    title: "Try Hosting on Euphoria",
    subtitle: "Turn your space, experience, or local service into extra income.",
    sections: [
      {
        heading: "List Your Property in Minutes",
        body: "Click 'Host on Euphoria' in the top bar to upload up to 5 photos, set your nightly INR (₹) price, and publish your listing.",
      },
      {
        heading: "Track Bookings & Earnings",
        body: "Manage your listings on My Properties and monitor total earnings and upcoming check-ins on My Reservations.",
      },
    ],
    ctaLabel: "Go to My Properties",
    ctaHref: "/properties",
  },
  "host-support": {
    category: "HOSTING",
    title: "Host Support",
    subtitle: "Dedicated tools and guidance for Euphoria hosts.",
    sections: [
      {
        heading: "Edit Listings Anytime",
        body: "Update titles, descriptions, guest capacity, or nightly pricing directly from My Properties.",
      },
      {
        heading: "Reservation Analytics",
        body: "View total earnings, booking counts, and upcoming check-ins in your Host Analytics dashboard.",
      },
    ],
    ctaLabel: "Open Host Analytics",
    ctaHref: "/reservations",
  },
  "explore-hosting-resources": {
    category: "HOSTING",
    title: "Explore Hosting Resources",
    subtitle: "Tips for great photography, pricing, and 5-star hospitality.",
    sections: [
      {
        heading: "Stand Out with Multi-Photo Galleries",
        body: "Listings with bright, clear photos and accurate amenity details attract more bookings and higher ratings.",
      },
      {
        heading: "Responsive Communication",
        body: "Reply quickly to guest questions via Messages to build trust and earn Guest Favourite status.",
      },
    ],
    ctaLabel: "Manage Properties",
    ctaHref: "/properties",
  },
  "how-to-host-responsibly": {
    category: "HOSTING",
    title: "How to Host Responsibly",
    subtitle: "Best practices for safety, local compliance, and great guest stays.",
    sections: [
      {
        heading: "Clear House Rules & Local Guidelines",
        body: "Set clear expectations around check-in, guest count, and quiet hours, and follow local tourism and safety guidelines.",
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
