// Abstract wall illustrations, never presented as venue photos.
const colors = [
  ["#c5bafa", "#5b41d7", "#312374", "#eaff81"],
  ["#ffce99", "#fc845b", "#a63550", "#fff5cd"],
  ["#a3eddb", "#389eaa", "#165477", "#fff57d"],
  ["#ffb8d7", "#eb619b", "#85286d", "#fff3c2"],
  ["#bde3ff", "#5483eb", "#273577", "#f4f4ff"],
];
export default function Wall({ id }: { id: string }) {
  const seed = Number(id.slice(1));
  const [light, mid, dark, hold] = colors[seed % colors.length];
  const x = 42 + (seed % 72);
  return (
    <svg
      className="wall"
      aria-hidden="true"
      viewBox="0 0 180 120"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="180" height="120" fill={light} />
      <path fill={mid} d={`M${x} -5L${x + 24} 58 26 125H190V-5Z`} />
      <path fill={dark} d={`M${x + 24} 58L190 20V125H26Z`} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = 26 + (seed % 34) + i * 10 + (i % 2 ? 17 : -8),
          b = 112 - i * 13;
        return (
          <g
            key={i}
            transform={`translate(${a} ${b}) rotate(${((seed + i * 27) % 120) - 60}) scale(${i % 3 === 0 ? 1.2 : 0.82})`}
          >
            <path
              d="M-8 3Q-7 -4 5 -3Q11 1 5 5L-5 7Z"
              fill="#171438"
              opacity=".55"
            />
            <path d="M-8 1Q-7 -6 5 -5Q11 -1 5 3L-5 5Z" fill={hold} />
            <circle r="1" fill={dark} />
          </g>
        );
      })}
    </svg>
  );
}
