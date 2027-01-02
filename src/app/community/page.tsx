"use client";

import MemberHeader from "@/components/MemberHeader";
import { useState } from "react";

export default function Community() {
  const [activeTab, setActiveTab] = useState("posts");

  const [joined, setJoined] = useState<number[]>([]);
  const posts = [
    [
      "Alex",
      "I finally finished the blue overhang. Keeping my heel on until the last move made the difference.",
    ],
    [
      "Casey",
      "Any tips on warming up for slab? I keep rushing the first few moves.",
    ],
    [
      "Jamie",
      "I’m practising quiet feet this week. What drills have worked for you?",
    ],
  ];
  const sessions = [
    "Beginner bouldering",
    "Slab practice",
    "Open climbing session",
  ];
  return (
    <div className="members">
      <MemberHeader />
      <h1>Community</h1>
      <p>Demo board · Changes last until you leave this page.</p>
      <div className="regions">
        {["posts", "meetups"].map((t) => (
          <button
            aria-pressed={activeTab === t}
            key={t}
            onClick={() => setActiveTab(t)}
          >
            {t === "posts" ? "Posts" : "Meetups"}
          </button>
        ))}
      </div>
      {activeTab === "posts"
        ? posts.map(([name, body]) => (
            <article key={name}>
              <h2>{name}</h2>
              <p>{body}</p>
            </article>
          ))
        : sessions.map((name, i) => (
            <article key={name}>
              <h2>{name}</h2>
              <p>
                {
                  ["Saturday morning", "Saturday afternoon", "Sunday morning"][
                    i
                  ]
                }{" "}
                · {joined.includes(i) ? 1 : 2} spots left
              </p>
              <button
                className="join"
                aria-pressed={joined.includes(i)}
                onClick={() =>
                  setJoined(
                    joined.includes(i)
                      ? joined.filter((n) => n !== i)
                      : [...joined, i],
                  )
                }
              >
                {joined.includes(i) ? "Leave meetup" : "Join meetup"}
              </button>
            </article>
          ))}
    </div>
  );
}
