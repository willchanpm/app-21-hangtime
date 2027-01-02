"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  markGymVisit,
  logClimb,
  getGymStats,
  type GymVisit,
} from "@/utils/gymStats";
import { type Gym, facilities, osm } from "@/utils/gyms";
import Wall from "./Wall";

export default function GymCard({
  gym,
  isHomeGym,
  onHome,
  distance,
  detail = false,
}: {
  gym: Gym;
  isHomeGym: boolean;
  onHome: () => void;
  distance?: number;
  detail?: boolean;
}) {
  const [stats, setStats] = useState<GymVisit>();
  useEffect(() => setStats(getGymStats().visits[gym.id]), [gym.id]);
  const tags = gym.facilities.map((f) => facilities[f]).filter(Boolean);
  return (
    <article>
      <Wall id={gym.id} />
      <div>
        <small>{gym.location}</small>
        {detail ? (
          <h2 className="text-3xl font-bold my-2">{gym.name}</h2>
        ) : (
          <h3>
            <Link prefetch={false} href={"/gym/" + gym.id}>
              {gym.name} ↗
            </Link>
          </h3>
        )}
        {gym.address && <p>{gym.address}</p>}
        {tags.length > 0 && <p>{tags.join(" · ")}</p>}
        {detail && (
          <>
            <p>
              {gym.hours
                ? "Regular hours (local) · " + gym.hours
                : "Check opening hours before visiting."}
            </p>
            {gym.hours && (
              <p className="text-gray-600">Holiday hours may vary.</p>
            )}
            {gym.approx && <p>Approximate street address pin</p>}
            {gym.website && (
              <a
                className="mr-4"
                href={gym.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                Gym website ↗
              </a>
            )}{" "}
            <a
              className="mr-3"
              href={osm(gym)}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on map ↗
            </a>
          </>
        )}
        <details open={detail}>
          <summary>Visits &amp; climbs</summary>
          <p aria-live="polite">
            {stats?.visitCount || 0}{" "}
            {stats?.visitCount === 1 ? "visit" : "visits"} ·{" "}
            {stats?.climbCount || 0}{" "}
            {stats?.climbCount === 1 ? "climb" : "climbs"}
          </p>
          <button onClick={() => setStats(markGymVisit(gym.id, gym.name))}>
            Log visit
          </button>
          {stats && (
            <button onClick={() => setStats(logClimb(gym.id))}>
              + Log climb
            </button>
          )}
        </details>
      </div>
      <aside>
        {distance !== undefined && (
          <b>
            {distance < 10
              ? distance.toFixed(1)
              : Math.round(distance).toLocaleString("en-AU")}{" "}
            km
          </b>
        )}
        <button
          aria-pressed={isHomeGym}
          title={isHomeGym ? "Remove home gym" : "Set home gym"}
          onClick={onHome}
        >
          {isHomeGym ? "★ Home gym" : "Set home gym"}
        </button>
      </aside>
    </article>
  );
}
