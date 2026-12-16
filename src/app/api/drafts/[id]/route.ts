import { getRequestSessionUser } from "@/lib/auth";
import { students } from "@/lib/students";
import { getOpening } from "@/lib/openings";
type Params = { params: Promise<{ id: string }> };
export async function PUT(req: Request, { params }: Params) {
  const user = await getRequestSessionUser();
  if (!user) return new Response(null, { status: 401 });
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 100000
  )
    return new Response(null, { status: 400 });
  const { id } = await params;
  const job = await getOpening(id);
  if (!job || job.closed) return new Response(null, { status: 404 });
  const data = await req.json().catch(() => null);
  if (
    typeof data?.draft !== "string" ||
    !data.draft.trim() ||
    data.draft.length > 20000
  )
    return new Response(null, { status: 400 });
  await students()`INSERT INTO future_minds.drafts(user_id,job_id,job_title,company,content) VALUES(${user.id},${id},${job.title},${job.company},${data.draft})
 ON CONFLICT(user_id,job_id) DO UPDATE SET content=excluded.content,updated_at=now()`;
  return new Response(null, { status: 204 });
}
export async function DELETE(_req: Request, { params }: Params) {
  const user = await getRequestSessionUser();
  if (!user) return new Response(null, { status: 401 });
  const { id } = await params;
  await students()`DELETE FROM future_minds.drafts WHERE user_id=${user.id} AND job_id=${id}`;
  return new Response(null, { status: 204 });
}
