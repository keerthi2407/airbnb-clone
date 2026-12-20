"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import {
  AiOutlineCalendar,
  AiOutlineCreditCard,
  AiOutlineDown,
  AiOutlineHome,
  AiOutlineMessage,
  AiOutlineSafetyCertificate,
  AiOutlineSearch,
  AiOutlineUser,
} from "react-icons/ai";
import { toast } from "react-toastify";

interface FaqItem {
  id: string;
  category: "Bookings" | "Payments" | "Hosting" | "Account";
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    id: "book-stay",
    category: "Bookings",
    question: "How do I book a stay on Euphoria?",
    answer:
      "Open any listing, select your check-in and check-out dates on the calendar, and click Reserve. You'll see the full INR (₹) breakdown including service fee (10%) and GST (12%) before confirming in the Checkout modal.",
  },
  {
    id: "cancel-trip",
    category: "Bookings",
    question: "How do I cancel a reservation?",
    answer:
      "Go to My Trips from the top-right menu, find your upcoming reservation, and click 'Cancel reservation'. Your dates are released immediately.",
  },
  {
    id: "message-host",
    category: "Bookings",
    question: "How can I contact a host before booking?",
    answer:
      "On any listing page, click the 'Message Host' button next to the host's name to open a direct conversation in your Messages inbox.",
  },
  {
    id: "payment-methods",
    category: "Payments",
    question: "Which payment methods are supported?",
    answer:
      "Euphoria supports UPI / QR (GPay, PhonePe, Paytm), Credit & Debit Cards, and Net Banking, with all prices displayed in Indian Rupees (₹ INR).",
  },
  {
    id: "fees-gst",
    category: "Payments",
    question: "What fees and taxes are included at checkout?",
    answer:
      "Your checkout summary itemizes the nightly rate × number of nights, a 10% Euphoria service fee, and 12% GST so you know the exact total before paying.",
  },
  {
    id: "aircover",
    category: "Bookings",
    question: "What does AirCover protection include?",
    answer:
      "Every booking includes free protection against host cancellations, listing inaccuracies, and trouble checking in.",
  },
  {
    id: "list-property",
    category: "Hosting",
    question: "How do I list my property, experience, or service?",
    answer:
      "Click 'Host on Euphoria' in the navigation bar, choose Homes, Experiences, or Services, pick a category, set your location on the map, upload up to 5 photos, and set your nightly price in ₹.",
  },
  {
    id: "edit-property",
    category: "Hosting",
    question: "Can I edit or delete my property after publishing?",
    answer:
      "Yes! Open 'My properties' from your profile menu. Each listing has both 'Edit property' (to update title, description, price, or room counts) and 'Delete property'.",
  },
  {
    id: "host-earnings",
    category: "Hosting",
    question: "Where do I track my bookings and host earnings?",
    answer:
      "Visit 'My reservations' from your menu to view your Host Analytics dashboard—showing Total Earnings (₹), Total Bookings, Upcoming Check-ins, and Average Booking Value.",
  },
  {
    id: "wishlists-profile",
    category: "Account",
    question: "How do I organize favorites or update my profile?",
    answer:
      "Use 'My favorites' to create named Wishlist collections (e.g., Goa Trip) and 'My profile' to update your name, phone number, and bio.",
  },
];

const QUICK_ACTIONS = [
  {
    title: "My Trips",
    desc: "View bookings or cancel",
    href: "/trips",
    icon: AiOutlineCalendar,
  },
  {
    title: "Messages",
    desc: "Chat with hosts & guests",
    href: "/messages",
    icon: AiOutlineMessage,
  },
  {
    title: "My Properties",
    desc: "Create or edit listings",
    href: "/properties",
    icon: AiOutlineHome,
  },
  {
    title: "Host Analytics",
    desc: "Track ₹ earnings & stays",
    href: "/reservations",
    icon: AiOutlineCreditCard,
  },
  {
    title: "My Profile",
    desc: "Update account details",
    href: "/profile",
    icon: AiOutlineUser,
  },
  {
    title: "Safety Info",
    desc: "Community & stay safety",
    href: "/info/safety-information",
    icon: AiOutlineSafetyCertificate,
  },
];

const CATEGORIES = ["All", "Bookings", "Payments", "Hosting", "Account"] as const;

function HelpCenterClient() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [openId, setOpenId] = useState<string | null>("book-stay");

  const [ticketName, setTicketName] = useState("");
  const [ticketEmail, setTicketEmail] = useState("");
  const [ticketTopic, setTicketTopic] = useState("Booking & Reservations");
  const [ticketMessage, setTicketMessage] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketName.trim() || !ticketEmail.trim() || !ticketMessage.trim()) {
      toast.error("Please fill in your name, email, and message");
      return;
    }
    const refId = `EUP-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refId);
    setTicketMessage("");
    toast.success(`Support request ${refId} submitted!`);
  };

  return (
    <div className="max-w-4xl mx-auto pt-8 pb-16 flex flex-col gap-10">
      {/* Header + Search */}
      <div className="rounded-2xl bg-gradient-to-r from-rose-50 via-white to-rose-50 border border-neutral-200 p-6 md:p-8 flex flex-col gap-4">
        <span className="text-xs font-bold tracking-wider uppercase text-rose-500">
          SUPPORT
        </span>
        <h1 className="text-3xl font-bold text-neutral-900">
          Euphoria Help Center
        </h1>
        <p className="text-neutral-600 text-sm md:text-base">
          Search guides, manage your bookings, or contact our support team.
        </p>
        <div className="relative mt-1">
          <AiOutlineSearch
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help topics (e.g., refund, UPI, hosting, AirCover)..."
            className="w-full pl-11 pr-4 py-3 rounded-full border border-neutral-300 bg-white text-sm outline-none focus:border-black shadow-sm"
          />
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold text-neutral-900">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.title}
              href={action.href}
              className="border border-neutral-200 rounded-2xl p-4 bg-white hover:border-neutral-900 hover:shadow-sm transition flex items-start gap-3"
            >
              <action.icon size={22} className="text-rose-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-neutral-900">
                  {action.title}
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">{action.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive FAQ Section */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-xl font-bold text-neutral-900">
            Frequently Asked Questions
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                  activeCategory === cat
                    ? "bg-neutral-900 text-white border-neutral-900"
                    : "bg-white text-neutral-700 border-neutral-300 hover:border-black"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {filteredFaqs.length === 0 ? (
            <div className="border rounded-2xl p-6 text-center text-sm text-neutral-500 bg-white">
              No matching help articles found. Try another keyword or submit a
              support request below.
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="border border-neutral-200 rounded-2xl bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left gap-4 hover:bg-neutral-50 transition"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-rose-500">
                        {faq.category}
                      </span>
                      <p className="font-semibold text-sm md:text-base text-neutral-900">
                        {faq.question}
                      </p>
                    </div>
                    <AiOutlineDown
                      size={18}
                      className={`text-neutral-500 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Contact Support Form */}
      <section className="border border-neutral-200 rounded-2xl p-6 bg-white shadow-sm flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-900">
            Still need help? Contact Support
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            Send us a message and we&apos;ll get back to you within 24 hours.
          </p>
        </div>

        {submittedRef && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            Request received! Your support ticket ID is{" "}
            <span className="font-bold">{submittedRef}</span>.
          </div>
        )}

        <form onSubmit={handleSupportSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={ticketName}
              onChange={(e) => setTicketName(e.target.value)}
              placeholder="Your full name"
              className="border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-black"
            />
            <input
              type="email"
              value={ticketEmail}
              onChange={(e) => setTicketEmail(e.target.value)}
              placeholder="Email address"
              className="border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-black"
            />
          </div>
          <select
            value={ticketTopic}
            onChange={(e) => setTicketTopic(e.target.value)}
            className="border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm bg-white outline-none focus:border-black"
          >
            <option>Booking &amp; Reservations</option>
            <option>Payments, UPI &amp; Refunds</option>
            <option>Host Support &amp; Listings</option>
            <option>Account &amp; Safety</option>
          </select>
          <textarea
            rows={3}
            value={ticketMessage}
            onChange={(e) => setTicketMessage(e.target.value)}
            placeholder="Describe how we can help..."
            className="border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-black"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition"
            >
              Submit Request
            </button>
            <Link
              href="/"
              className="px-5 py-2.5 rounded-full border border-neutral-300 hover:border-black text-neutral-800 text-sm font-semibold transition"
            >
              Back to Home
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}

export default HelpCenterClient;
