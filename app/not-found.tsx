import Link from "next/link";

export default function NotFound() {
  return (
    <section className="band" style={{ minHeight: "60svh", display: "grid", placeItems: "center", textAlign: "center" }}>
      <div>
        <h1>Nothing to wear here</h1>
        <p className="lead" style={{ marginInline: "auto" }}>This page isn&apos;t in the closet. Try the home page instead.</p>
        <Link className="btn primary" href="/">Back to home</Link>
      </div>
    </section>
  );
}
