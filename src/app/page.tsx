import {
  Directory,
  LibraryHeader,
  Heading,
  Reading,
} from "@/components/Library";
import { RoadmapShelf } from "@/components/RoadmapShelf";

export default function Home() {
  return (
    <div className="library">
      <LibraryHeader
        title="The developer library"
        subtitle="Free roadmaps, study notes and interview practice for your first tech job."
      />
      <div className="wrap">
        <div className="libraryFloor">
          <section>
            <Heading title="Roadmaps" url="/roadmap" label="All paths" />
            <RoadmapShelf />
          </section>
          <section>
            <Heading title="Resources" url="/resources" label="View all" />
            <Directory />
          </section>
        </div>
        <Reading />
      </div>
    </div>
  );
}
