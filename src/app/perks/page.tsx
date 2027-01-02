"use client";

import MemberHeader from "@/components/MemberHeader";
import { useState } from "react";

const perks = [
  {
    emoji: "🎟️",
    title: "Free Day Pass",
    description: "One free visit per month to partner gyms",
  },
  {
    emoji: "☕",
    title: "Free Coffee or Snack",
    description: "Monthly treat from gym cafes or partners",
  },
  {
    emoji: "🧗",
    title: "Discounted Coaching",
    description: "Save up to 25% on private coaching sessions",
  },
  {
    emoji: "📚",
    title: "Course Discounts",
    description: "Reduced pricing on beginner, lead, and bouldering courses",
  },
  {
    emoji: "📊",
    title: "Advanced Stats",
    description: "Access to streaks, climb trends, and more",
  },
  {
    emoji: "🏅",
    title: "Custom Profile & Badge",
    description: "Stand out on the leaderboard and profile",
  },
  {
    emoji: "🚀",
    title: "Priority Access",
    description: "Try new features and join invite-only events first",
  },
];

export default function PerksPage() {
  const [isYearly, setIsYearly] = useState(false);
  const monthlyPrice = 4.99;
  const yearlyPrice = 49.99;
  const currentPrice = isYearly ? yearlyPrice : monthlyPrice;

  return (
    <div className="members">
      <MemberHeader />
      <h1>Hangtime+</h1>
      <p>Membership demo · No billing or sign-up</p>
      <div className="regions">
        <button aria-pressed={!isYearly} onClick={() => setIsYearly(false)}>
          Monthly
        </button>
        <button aria-pressed={isYearly} onClick={() => setIsYearly(true)}>
          Yearly
        </button>
      </div>
      <p>
        <strong className="text-4xl tracking-tight">${currentPrice}</strong> per{" "}
        {isYearly ? "year" : "month"}
      </p>
      <div className="benefits">
        {perks.map((p) => (
          <article key={p.title}>
            <h2>{p.title}</h2>
            <p>{p.description}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
