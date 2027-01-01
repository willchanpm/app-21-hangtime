"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import LoadingSpinner from "@/components/LoadingSpinner";
import { chooseGym } from "@/utils/userProfile";
import GymCard from "@/components/GymCard";

interface Facility {
  id: string;
  label: string;
  icon: string;
}

const facilities: Facility[] = [
  { id: "moonboard", label: "Moonboard", icon: "🌙" },
  { id: "cafe", label: "Cafe", icon: "☕" },
  { id: "weights", label: "Weights", icon: "🏋️" },
  { id: "sauna", label: "Sauna", icon: "🧖" },
  { id: "yoga", label: "Yoga Studio", icon: "🧘" },
  { id: "showers", label: "Showers", icon: "🚿" },
  { id: "lockers", label: "Lockers", icon: "🔒" },
  { id: "training", label: "Training Area", icon: "💪" },
];

interface Gym {
  id: number;
  name: string;
  location: string;
  distance: number;
  rating: number;
  hours: {
    open: string;
    close: string;
  };
  imageUrl: string;
  facilities: string[];
}

export default function Directory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFacilities, setSelectedFacilities] = useState<Set<string>>(
    new Set(),
  );
  const [home, setHome] = useState("");
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchGyms() {
      try {
        const response = await fetch("/api/gyms");
        if (!response.ok) {
          throw new Error("Failed to fetch gyms");
        }
        const data = await response.json();
        setGyms(data);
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

    setHome(localStorage.getItem("homeGymId") || "");
    fetchGyms();
  }, []);

  const toggleFacility = (facilityId: string) => {
    setSelectedFacilities((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(facilityId)) {
        newSet.delete(facilityId);
      } else {
        newSet.add(facilityId);
      }
      return newSet;
    });
  };

  const filteredGyms = gyms.filter((gym) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      gym.name.toLowerCase().includes(searchLower) ||
      gym.location.toLowerCase().includes(searchLower);

    const matchesFacilities =
      selectedFacilities.size === 0 ||
      Array.from(selectedFacilities).every((facility) =>
        gym.facilities.includes(facility),
      );

    return matchesSearch && matchesFacilities;
  });

  const homeGym = gyms.find((g) => String(g.id) === home);
  return (
    <div className="venues">
      <header>
        <b>◢ HANGTIME</b>
        <Link href="/perks">Member perks ↗</Link>
      </header>
      <section className="city">
        <div>
          <small>SEATTLE, WA　 /　 DEMO GUIDE</small>
          <h1>Find your wall.</h1>
        </div>
        {homeGym && (
          <Link href={"/gym/" + encodeURIComponent(homeGym.name)}>
            ★ Home gym · {homeGym.name} →
          </Link>
        )}
      </section>
      <input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        type="search"
        placeholder="Search gyms or neighbourhoods"
        aria-label="Search gyms or neighbourhoods"
      />
      <div className="amenities">
        {facilities.map((f) => (
          <button
            key={f.id}
            aria-pressed={selectedFacilities.has(f.id)}
            onClick={() => toggleFacility(f.id)}
          >
            {selectedFacilities.has(f.id) ? "✓ " : ""}
            {f.label}
          </button>
        ))}
      </div>
      <section className="counts">
        <h2 aria-live="polite">
          {filteredGyms.length} {filteredGyms.length === 1 ? "gym" : "gyms"}
        </h2>
        {(searchQuery || selectedFacilities.size > 0) && (
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedFacilities(new Set());
            }}
          >
            Clear filters ×
          </button>
        )}
        <span>Nearest first</span>
      </section>
      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        <button onClick={() => location.reload()}>
          Couldn’t load gyms. Retry
        </button>
      ) : !filteredGyms.length ? (
        <p>No gyms match all these filters.</p>
      ) : (
        filteredGyms
          .sort((a, b) => a.distance - b.distance)
          .map((gym) => (
            <GymCard
              key={gym.id}
              gym={gym}
              facilities={facilities}
              isHomeGym={String(gym.id) === home}
              onHome={() => {
                chooseGym(gym);
                setHome(String(gym.id));
              }}
            />
          ))
      )}
    </div>
  );
}
