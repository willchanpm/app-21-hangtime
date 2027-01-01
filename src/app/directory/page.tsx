"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { chooseGym } from "@/utils/userProfile";
import { type Gym, facilities, km, searchable, normalize } from "@/utils/gyms";
import GymCard from "@/components/GymCard";
import GymSources from "@/components/GymSources";
const brisbane = { lat: -27.4698, lon: 153.0251 };
export default function Directory() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [home, setHome] = useState("");
  const [limit, setLimit] = useState(20);
  const [origin, setOrigin] = useState(brisbane);
  const [notice, setNotice] = useState("");
  const [finding, setFinding] = useState(false);
  useEffect(() => {
    setHome(localStorage.getItem("homeGymId") || "");
    setQuery(new URLSearchParams(location.search).get("q") || "");
    fetch("/gyms.json")
      .then((r) => r.json())
      .then(setGyms)
      .catch(() => setError(true));
  }, []);
  function locate() {
    if (origin !== brisbane) {
      setOrigin(brisbane);
      setLimit(20);
      return;
    }
    const failed = () => {
      setNotice("Location unavailable. Search by city or suburb instead.");
      setFinding(false);
    };
    if (!navigator.geolocation) return failed();
    setFinding(true);
    setNotice("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setOrigin({ lat: coords.latitude, lon: coords.longitude });
        setFinding(false);
        setLimit(20);
      },
      failed,
      { timeout: 10000, maximumAge: 60000 },
    );
  }
  const index = useMemo(
    () =>
      gyms
        .map((g) => ({ gym: g, text: searchable(g), distance: km(origin, g) }))
        .sort((a, b) => a.distance - b.distance),
    [gyms, origin],
  );
  const words = normalize(query).split(" ");
  const results = index.filter(
    ({ gym, text }) =>
      words.every((w) => text.includes(w)) &&
      selected.every((f) => gym.facilities.includes(f)),
  );
  const homeGym = gyms.find((g) => g.id === home);
  const ref = origin === brisbane ? "Brisbane CBD" : "your location";
  return (
    <div className="venues">
      <header>
        <b>◢ HANGTIME</b>
        <Link href="/perks">Member perks ↗</Link>
      </header>
      <section className="city">
        <div>
          <small>WORLDWIDE　 /　 CLIMBING GUIDE</small>
          <h1>Find your wall.</h1>
        </div>
        {homeGym && (
          <Link href={"/gym/" + homeGym.id}>★ Home gym · {homeGym.name} →</Link>
        )}
      </section>
      <div className="finder">
        <input
          type="search"
          aria-label="Search gyms, suburbs, cities or countries"
          placeholder="Gym, suburb, city or country"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            const url = new URL(location.href);
            if (e.target.value) url.searchParams.set("q", e.target.value);
            else url.searchParams.delete("q");
            history.replaceState(null, "", url);
            setLimit(20);
          }}
        />
        <button disabled={finding} onClick={locate}>
          {finding
            ? "Locating…"
            : origin === brisbane
              ? "◎ Use my location"
              : "Reset location"}
        </button>
      </div>
      {notice && <p role="status">{notice}</p>}
      <div className="amenities">
        {Object.entries(facilities)
          .filter(([id]) => gyms.some((g) => g.facilities.includes(id)))
          .map(([id, label]) => (
            <button
              key={id}
              aria-pressed={selected.includes(id)}
              onClick={() => {
                setLimit(20);
                setSelected(
                  selected.includes(id)
                    ? selected.filter((v) => v !== id)
                    : [...selected, id],
                );
              }}
            >
              {selected.includes(id) ? "✓ " : ""}
              {label}
            </button>
          ))}
      </div>
      {selected.length > 0 && (
        <p className="text-sm">
          Only gyms with all selected features listed are shown.
        </p>
      )}
      <section className="counts">
        <h2 aria-live="polite">
          {gyms.length
            ? results.length.toLocaleString("en-AU") +
              " " +
              (results.length === 1 ? "gym" : "gyms")
            : "Gyms"}
        </h2>
        {(query || selected.length > 0) && (
          <button
            onClick={() => {
              setQuery("");
              history.replaceState(null, "", location.pathname);
              setSelected([]);
              setLimit(20);
            }}
          >
            Clear filters ×
          </button>
        )}
        <span>Straight line from {ref}</span>
      </section>
      {error ? (
        <button onClick={() => location.reload()}>
          Couldn’t load gyms. Retry
        </button>
      ) : !gyms.length ? (
        <p role="status">Loading gyms…</p>
      ) : !results.length ? (
        <p className="py-6">
          No matches. Try another place or remove a filter.
        </p>
      ) : (
        results.slice(0, limit).map(({ gym, distance }) => (
          <GymCard
            key={gym.id}
            gym={gym}
            distance={distance}
            isHomeGym={home === gym.id}
            onHome={() => {
              chooseGym(gym);
              setHome(gym.id);
            }}
          />
        ))
      )}
      {results.length > limit && (
        <button className="more" onClick={() => setLimit(limit + 20)}>
          Show more gyms ↓
        </button>
      )}
      <GymSources />
    </div>
  );
}
