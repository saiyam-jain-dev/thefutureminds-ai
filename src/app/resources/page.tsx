import { LibraryHeader, Directory, Reading } from "@/components/Library";
export const metadata = { title: "Free study resources" };
export default function Resources() {
  return (
    <div className="library resourcesPage">
      <LibraryHeader
        title="Resources"
        subtitle="Find a concept, practise a skill or prepare for an interview."
      />
      <div className="wrap">
        <Directory full />
        <Reading />
      </div>
    </div>
  );
}
