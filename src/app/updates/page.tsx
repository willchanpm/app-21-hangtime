"use client";

import MemberHeader from "@/components/MemberHeader";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import LoadingSpinner from "../../components/LoadingSpinner";
import type { Gym } from "@/utils/gyms";
import Wall from "@/components/Wall";
import GymSources from "@/components/GymSources";
export default function Home() {
  const router = useRouter();
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchGyms() {
      try {
        const response = await fetch("/gyms.json");
        if (!response.ok) {
          throw new Error("Failed to fetch gyms");
        }
        const data = await response.json();
        setGyms(
          data
            .filter((g: Gym) => g.checked && g.location.includes("Brisbane"))
            .slice(0, 3),
        );
        setError(null);
      } catch (err) {
        setError(
          `Failed to load gyms: ${
            err instanceof Error ? err.message : "Unknown error"
          }`,
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchGyms();
  }, []);

  const handleGymClick = (gym: Gym) => {
    router.push(`/gym/${gym.id}`);
  };

  return (
    <div className="members">
      <MemberHeader />
      <h1 className="text-xl font-bold text-text-dark">Featured Gyms</h1>

      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="bg-red-50 text-red-500 p-4 rounded-xl text-center">
          {error}
        </div>
      ) : (
        <div className="space-y-4">
          {gyms.map((gym) => (
            <button
              className="w-full bg-white rounded-xl flex items-center p-4 gap-4 text-left"
              key={gym.id}
              onClick={() => handleGymClick(gym)}
            >
              <span className="w-20 shrink-0">
                <Wall id={gym.id} />
              </span>
              <span className="font-bold">
                {gym.name} ↗
                <small className="font-normal block">{gym.location}</small>
              </span>
            </button>
          ))}
          <GymSources />
        </div>
      )}

      <a href="/perks" className="memberPromo">
        Explore Hangtime+ perks →
      </a>
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-text-dark">Sample updates</h2>
        <div className="space-y-4">
          {[
            {
              id: 1,
              image: "/gym-update-1.png",
              title: "New Equipment Update",
              time: "2 hours ago",
              description:
                "New routes just set in the bouldering area! Come check them out!",
            },
            {
              id: 2,
              image: "/gym-update-2.png",
              title: "Climbing Wall Update",
              time: "4 hours ago",
              description: "Added new training equipment in the weight room!",
            },
          ].map((update) => (
            <div key={update.id} className="bg-white p-4 rounded-xl shadow-md">
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                    <Image
                      src={update.image}
                      alt={update.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-medium text-primary">{update.title}</p>
                    <p className="text-sm text-text-muted">{update.time}</p>
                  </div>
                </div>
                <p className="text-text-dark">
                  {update.description} <span className="text-accent">🧗‍♂️</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
