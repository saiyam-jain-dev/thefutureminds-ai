import { notFound } from "next/navigation";
import { paths } from "@/data/paths";
import Steps from "./steps";
export function generateStaticParams() {
  return paths.map(({ slug }) => ({ slug }));
}
export default async function Path({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const path = paths.find((p) => p.slug === slug);
  if (!path) notFound();
  return <Steps key={slug} path={path} />;
}
