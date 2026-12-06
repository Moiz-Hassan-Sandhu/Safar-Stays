import { Action, Heading } from "@/components/Shared";
export const metadata = {
  title: "Page not found",
  description: "Return to the Safar Stays hotel collection.",
};
export default function NotFound() {
  return (
    <section className="py-10">
      <Heading
        label="404 · Page not found"
        title="This stay is off the map."
        description="The address you opened doesn’t match a page in our collection."
      />
      <Action href="/hotels">Browse hotels</Action>
    </section>
  );
}
