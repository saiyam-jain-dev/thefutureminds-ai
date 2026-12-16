import { Account } from "@/components/Account";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Account register={false} returnTo={(await searchParams).next || "/"} />
  );
}
