import { redirect } from "next/navigation";
import { getRequestSessionUser } from "@/lib/auth";

import Settings from "./settings";
export default async function Page() {
  const user = await getRequestSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="school">
      <div className="wrap read bodyPad">
        <small>My account</small>
        <h1>{user.name}</h1>
        <p>{user.email}</p>
        <Settings />
      </div>
    </div>
  );
}
