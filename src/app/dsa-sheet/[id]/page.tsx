import { problems } from "@/data/problems";
import { notFound } from "next/navigation";
import Practice from "./practice";
export function generateStaticParams() {
  return problems.map(({ id }) => ({ id }));
}
export default async function Problem({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const p = problems.find((x) => x.id === id);
  if (!p) notFound();
  // Only the repository's own reference functions run at build time.
  const answer = new Function("x", p.solution);
  const expected = p.inputs.map((x) => JSON.stringify(answer(x)));
  return <Practice key={id} p={p} expected={expected} />;
}
