import { BrowseMentorCard, BrowseMentorsSection } from "@/components/BrowseMentorsSection";
import { HeroSection } from "@/components/HeroSection";
import {
  BottomCtaSection,
  CompanyMarqueeSection,
  ExplainerVideoSection,
  FaqSection,
  FeatureTickerBanner,
  HowItWorksSection,
  JobsSpotlightSection,
  SuccessStoriesSection,
  WhySection,
} from "@/components/HomeSections";
import {
  getDynamicMentors,
  getDynamicSuccessStories,
  parseJsonArray,
  splitHeadline,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const mentors = getDynamicMentors();
  const stories = getDynamicSuccessStories();

  const heroMentors = mentors.slice(0, 3).map((m) => {
    const { role, company } = splitHeadline(m.headline);
    return {
      slug: m.slug,
      name: m.user?.name || "Mentor",
      role,
      company,
      img: m.image || m.user?.image || "",
    };
  });

  const browseCards: BrowseMentorCard[] = mentors.map((m, idx) => {
    const { role, company } = splitHeadline(m.headline);
    const niches = parseJsonArray<string>(m.tags);
    const ratings = [4.9, 4.8, 4.7, 4.6, 4.8, 4.7, 4.9, 4.5, 4.8, 4.6];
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
    <div className="relative min-h-screen bg-white overflow-x-hidden">
      <HeroSection initialMentors={heroMentors} />
      <CompanyMarqueeSection />
      <FeatureTickerBanner />
      <BrowseMentorsSection mentors={browseCards} />
      <ExplainerVideoSection />
      <JobsSpotlightSection />
      <HowItWorksSection />
      <WhySection />
      <SuccessStoriesSection stories={stories} />
      <BottomCtaSection />
      <FaqSection />
    </div>
  );
}
