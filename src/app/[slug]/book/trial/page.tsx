import { notFound } from "next/navigation";
import { TrialBookingClient } from "@/components/TrialBookingClient";
import { getDynamicMentorBySlug, parseMentorSchedule } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function TrialBookPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ service?: string; day?: string; time?: string }>;
}) {
  const { slug } = await params;
  const { service: serviceId, day, time } = await searchParams;
  const mentor = getDynamicMentorBySlug(slug);
  if (!mentor) notFound();

  const selectedService = serviceId
    ? mentor.services?.find((s) => s.id === serviceId)
    : undefined;

  return (
    <TrialBookingClient
      slug={mentor.slug}
      mentorName={mentor.user.name}
      headline={mentor.headline}
      image={mentor.image || mentor.user.image || ""}
      schedule={parseMentorSchedule(mentor.nextAvailable)}
      serviceId={selectedService?.id}
      serviceTitle={selectedService?.title}
      amountRupees={
        selectedService
          ? Math.round((selectedService.sellingPrice ?? selectedService.price) / 100)
          : mentor.trialPriceRupees || 99
      }
      initialDay={day}
      initialTime={time}
    />
  );
}
