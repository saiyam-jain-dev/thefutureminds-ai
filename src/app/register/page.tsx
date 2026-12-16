import { Account } from "@/components/Account";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Account register={true} returnTo={(await searchParams).next || "/"} />
  );
}
