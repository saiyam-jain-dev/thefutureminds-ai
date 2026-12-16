import Link from "next/link";
import { RoadmapShelf } from "@/components/RoadmapShelf";
import { ArrowRight } from "lucide-react";
export const metadata = { title: "Developer roadmaps" };
export default function Roadmaps() {
  return (
    <div className="library mapPage">
      <div className="wrap">
        <h1>Developer roadmaps</h1>
        <p>
          Pick a path and follow it from the basics to a project. Each step you
          complete is saved on this device.
        </p>
        <RoadmapShelf full />
        <Link href="/interview-roadmap" className="textLink">
          Explore the interview roadmap <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
