import { notFound } from "next/navigation";
import { BrowseMentorCard } from "@/components/BrowseMentorsSection";
import { FaqSection } from "@/components/HomeSections";
import { MentorsDirectoryClient } from "@/components/MentorsDirectoryClient";
import { domainFromSlug } from "@/data/site";
import { getDynamicMentors, parseJsonArray, splitHeadline } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function MentorCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const domain = domainFromSlug(category) || category.replace(/-/g, " ");
  if (!domain) notFound();

  const mentors: BrowseMentorCard[] = getDynamicMentors().map((m, idx) => {
    const { role, company } = splitHeadline(m.headline);
    const niches = parseJsonArray<string>(m.tags);
    const ratings = [4.8, 4.7, 4.9, 4.6, 4.8];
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
      <MentorsDirectoryClient mentors={mentors} initialDomain={domain} />
      <FaqSection />
    </>
  );
}
