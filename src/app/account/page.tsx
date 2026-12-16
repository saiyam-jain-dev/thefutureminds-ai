import { redirect } from "next/navigation";
import { getRequestSessionUser } from "@/lib/auth";

import { students } from "@/lib/students";
import { Saved } from "./saved";
import Settings from "./settings";
export default async function Page() {
  const user = await getRequestSessionUser();
  if (!user) redirect("/login");

  const drafts =
    await students()`SELECT job_id,job_title,company,content FROM future_minds.drafts WHERE user_id=${user.id} ORDER BY updated_at DESC`;
  return (
    <div className="school">
      <div className="wrap read bodyPad">
        <small>My account</small>
        <h1>{user.name}</h1>
        <p>{user.email}</p>
        <Saved
          items={drafts.map(({ job_id, job_title, company, content }) => ({
            job_id,
            job_title,
            company,
            content,
          }))}
        />
        <Settings />
      </div>
    </div>
  );
}
