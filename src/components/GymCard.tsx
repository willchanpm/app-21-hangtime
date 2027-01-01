"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import {
  markGymVisit,
  logClimb,
  isGymVisited,
  getGymVisitCount,
  getGymClimbCount,
} from "@/utils/gymStats";
import { getGymBanner } from "@/utils/gymImages";

interface GymCardProps {
  isHomeGym: boolean;
  onHome: () => void;
  gym: {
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
  };
  facilities: {
    id: string;
    label: string;
    icon: string;
  }[];
}

export default function GymCard({
  gym,
  facilities,
  isHomeGym,
  onHome,
}: GymCardProps) {
  const router = useRouter();
  const [isVisited, setIsVisited] = useState(false);
  const [visitCount, setVisitCount] = useState(0);
  const [climbCount, setClimbCount] = useState(0);
  const logoPath = getGymBanner(gym.name);

  useEffect(() => {
    setIsVisited(isGymVisited(gym.id.toString()));
    setVisitCount(getGymVisitCount(gym.id.toString()));
    setClimbCount(getGymClimbCount(gym.id.toString()));
  }, [gym.id]);

  const handleMarkVisited = () => {
    const visit = markGymVisit(gym.id.toString(), gym.name);
    setIsVisited(true);
    setVisitCount(visit.visitCount);
  };

  const handleLogClimb = () => {
    const stats = logClimb(gym.id.toString());
    setClimbCount(stats.climbCount);
  };

  const handleViewGym = () => {
    router.push(`/gym/${encodeURIComponent(gym.name)}`);
  };

  return (
    <article>
      <Image priority alt="" height={180} width={260} src={logoPath} />
      <div>
        <small>
          {gym.location}　·　★ {gym.rating}
        </small>
        <h3>
          <button onClick={handleViewGym}>{gym.name} ↗</button>
        </h3>
        <p>
          {gym.hours.open} – {gym.hours.close}
        </p>
        <details>
          <summary>Facilities &amp; visits</summary>
          <p>
            {gym.facilities
              .map((f) => facilities.find((item) => item.id === f)?.label)
              .join(" · ")}
          </p>
          <p aria-live="polite">
            {visitCount} {visitCount === 1 ? "visit" : "visits"} · {climbCount}{" "}
            {climbCount === 1 ? "climb" : "climbs"}
          </p>
          <button onClick={handleMarkVisited}>Log visit</button>
          {isVisited && <button onClick={handleLogClimb}>+ Log climb</button>}
        </details>
      </div>
      <aside>
        <b>{gym.distance} mi</b>
        <button disabled={isHomeGym} onClick={onHome}>
          {isHomeGym ? "★ Home gym" : "Set home gym"}
        </button>
      </aside>
    </article>
  );
}
