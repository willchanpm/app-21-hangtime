"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { chooseGym } from "@/utils/userProfile";
import type { Gym } from "@/utils/gyms";
import GymCard from "./GymCard";
import GymSources from "./GymSources";

export default function GymProfileContent({ gymId }: { gymId: string }) {
  const [gym, setGym] = useState<Gym>();
  const [error, setError] = useState("");
  const [home, setHome] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/gyms.json", { signal: controller.signal })
      .then((r) => r.json())
      .then((data: Gym[]) => {
        const venue = data.find((g) => g.id === gymId);
        if (!venue) setError("This gym is no longer listed.");
        else {
          setGym(venue);
          setHome(localStorage.getItem("homeGymId") === venue.id);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Unable to load this gym. Please retry.");
      });
    return () => controller.abort();
  }, [gymId]);
  return (
    <div className="venues">
      <header>
        <b>◢ HANGTIME</b>
        <Link href="/">← All gyms</Link>
      </header>
      {gym ? (
        <GymCard
          gym={gym}
          detail
          isHomeGym={home}
          onHome={() => {
            chooseGym(gym);
            setHome(true);
          }}
        />
      ) : (
        <p>{error || "Loading gym…"}</p>
      )}
      <GymSources />
    </div>
  );
}
