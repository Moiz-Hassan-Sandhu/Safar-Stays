"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="panel my-10">
      <h1>This page is temporarily unavailable</h1>
      <p className="my-4">Please try loading it again.</p>
      <button type="button" className="primary" onClick={reset}>Try again</button>
    </section>
  );
}
