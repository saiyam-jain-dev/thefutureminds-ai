"use client";
import Link from "next/link";
import { paths } from "@/data/paths";
import { Help } from "@/components/School";
import { useMarks } from "@/components/Controls";
export default function Steps({ path }: { path: (typeof paths)[number] }) {
  const { marks, toggle, error } = useMarks("fm-path-" + path.slug);
  const current = path.stages.find((_, i) => !marks.includes(String(i)));
  return (
    <div className="school">
      <div className="wrap narrow bodyPad">
        <Link href="/roadmap" className="textLink">
          ← All roadmaps
        </Link>
        <h1>{path.name}</h1>
        <p>
          {current
            ? marks.length + " of " + path.stages.length + " complete"
            : "Path complete. Try explaining your project in an interview."}{" "}
          · {error ? "Storage unavailable" : "Saved on this device"}
        </p>
        <progress max={path.stages.length} value={marks.length} />
        {path.stages.map(([name, task, label, url], i) => (
          <div key={name} className="milestone">
            <label>
              <input
                type="checkbox"
                checked={marks.includes(String(i))}
                onChange={() => toggle(String(i))}
              />
              {name}
            </label>
            <p>{task}</p>
            <Link className="textLink" href={url}>
              {label} ↗
            </Link>
          </div>
        ))}
        <Help topic={current?.[0] || path.name} />
      </div>
    </div>
  );
}
