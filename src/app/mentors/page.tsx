import { BrowseMentorCard } from "@/components/BrowseMentorsSection";
import { FaqSection } from "@/components/HomeSections";
import { MentorsDirectoryClient } from "@/components/MentorsDirectoryClient";
import { getDynamicMentors, parseJsonArray, splitHeadline } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function MentorsPage() {
  const mentors: BrowseMentorCard[] = getDynamicMentors().map((m, idx) => {
    const { role, company } = splitHeadline(m.headline);
    const niches = parseJsonArray<string>(m.tags);
    const ratings = [4.9, 4.8, 4.7, 4.6, 4.8, 4.7];
    return {
      slug: m.slug,
      name: m.user?.name || "Mentor",
      role,
      company,
      img: m.image || m.user?.image || "",
      rating: ratings[idx % ratings.length],
      niches: niches.length ? niches : ["Mentorship"],
      trialPrice: 99,
    };
  });

  return (
    <>
      <MentorsDirectoryClient mentors={mentors} />
      <FaqSection />
    </>
  );
}
