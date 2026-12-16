import { Session } from "./session";
export const metadata = { title: "1:1 mentorship with Samyak Jain" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  return (
    <Session topic={typeof topic === "string" ? topic.slice(0, 100) : ""} />
  );
}
