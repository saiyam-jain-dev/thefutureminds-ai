import Link from "next/link";
import { paths } from "@/data/paths";
import { ArrowUpRight } from "lucide-react";

function Print({ slug }: { slug: string }) {
  const lines = Array.from({ length: 14 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 180 130"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {slug === "frontend" && (
        <g transform="translate(6 2) skewY(-9)">
          {lines.slice(0, 9).map((i) => (
            <rect
              key={i}
              x={19 + i * 5}
              y={62 - i * 4}
              width="104"
              height="74"
              rx="3"
              fill="var(--cover)"
            />
          ))}
          <path d="M59 45h104M65 38h4m4 0h4m4 0h4M78 62h61M78 71h35M78 80h25" />
          <path
            d="M118 67l13 51 8-16 19 18 9-10-20-17 18-6Z"
            fill="currentColor"
            stroke="var(--cover)"
            strokeWidth="2"
          />
        </g>
      )}
      {slug === "ai" && (
        <g transform="translate(96 65)">
          {lines.map((i) => (
            <ellipse
              key={i}
              rx="28"
              ry="61"
              transform={"rotate(" + (i * 180) / 14 + ") translate(7 0)"}
            />
          ))}
          <circle r="15" fill="currentColor" />
        </g>
      )}
      {slug === "backend" && (
        <g>
          {lines.slice(0, 12).map((i) => (
            <ellipse
              key={i}
              cx="96"
              cy={101 - i * 6.9}
              rx="60"
              ry="18"
              fill="var(--cover)"
              strokeWidth={i % 4 === 0 ? 3 : 1.4}
            />
          ))}
          <ellipse cx="96" cy="25" rx="32" ry="9" fill="currentColor" />
        </g>
      )}
      {slug === "data" && (
        <g>
          {lines.slice(0, 7).map((i) => {
            const h = [25, 42, 30, 55, 79, 56, 96][i];
            return (
              <g
                key={i}
                transform={"translate(" + (25 + 19 * i) + " " + (118 - h) + ")"}
              >
                <path
                  d={"M0 0l12 5 7-6-12-5Z M12 5v" + h + "l7-6v-" + h + "Z"}
                  fill="currentColor"
                />
                <path d={"M0 0v" + h + "l12 5"} />
              </g>
            );
          })}
        </g>
      )}
      {slug === "fullstack" && (
        <g>
          {lines.slice(0, 6).map((i) => (
            <path
              d="M25 38 95 7 165 38 95 71Z"
              key={i}
              transform={"translate(0 " + (5 - i) * 10 + ")"}
              fill="var(--cover)"
            />
          ))}
          <path d="m56 38 39-17 39 17-39 18Z" fill="currentColor" />
        </g>
      )}
      {slug === "dsa" && (
        <g>
          {[0, 1, 2, 3].map((level) =>
            Array.from({ length: 2 ** level }, (_, i) => {
              const x = 95 + ((i + 0.5) / 2 ** level - 0.5) * 146,
                y = 18 + level * 31,
                dx = 146 / 2 ** (level + 2);
              return (
                <g key={i}>
                  {level < 3 && (
                    <path d={`M${x - dx} ${y + 31} L${x} ${y} l${dx} 31`} />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={10 - level}
                    fill={level % 2 ? "currentColor" : "var(--cover)"}
                  />
                </g>
              );
            }),
          )}
        </g>
      )}
    </svg>
  );
}
export function RoadmapShelf({ full = false }: { full?: boolean }) {
  return (
    <div className={full ? "books fullShelf" : "books"}>
      {["frontend", "ai", "backend", "data", "fullstack", "dsa"].map((slug) => {
        const p = paths.find((path) => path.slug === slug)!;
        return (
          <Link
            href={"/roadmap/" + slug}
            key={slug}
            aria-label={p.name}
            className="volume"
          >
            <div className={"book ink-" + slug}>
              <strong>{p.name}</strong>
              <Print slug={p.slug} />
              <span>
                {p.stages.length} stages <ArrowUpRight size={16} />
              </span>
            </div>
            {full && (
              <div className="synopsis">
                <h2>{p.name}</h2>
                <p>{p.desc}</p>
                <span>
                  Start with {p.stages[0][0]} <ArrowUpRight size={16} />
                </span>
              </div>
            )}
          </Link>
        );
      })}
    </div>
  );
}
