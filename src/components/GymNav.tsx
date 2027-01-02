"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
export default function GymNav() {
  const path = usePathname();
  const links = [
    ["/", "Gyms"],
    ["/updates", "Updates"],
    ["/leaderboard", "Leaderboard"],
    ["/community", "Community"],
    ["/profile", "Profile"],
    ["/perks", "Perks"],
  ];
  return (
    <header className="gymHeader">
      <Link className="gymBrand" href="/">
        ◢ HANGTIME
      </Link>
      <nav aria-label="Main">
        {links.map(([href, name]) => (
          <Link
            key={href}
            href={href}
            aria-current={
              href === path ||
              (href === "/" &&
                (path.startsWith("/gym/") || path === "/directory"))
                ? "page"
                : undefined
            }
          >
            {name}
          </Link>
        ))}
      </nav>
    </header>
  );
}
