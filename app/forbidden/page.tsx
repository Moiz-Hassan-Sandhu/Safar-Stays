import { Action, Heading } from "@/components/Shared";

export const metadata = { title: "Access denied" };

export default function Forbidden() {
  return (
    <section className="py-10">
      <Heading label="403 · Access denied" title="You can’t open this page" description="This area requires a different account or role." />
      <Action href="/dashboard">My bookings</Action>
    </section>
  );
}
