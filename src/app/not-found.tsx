import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page pt-16">
      <h1 className="text-title">That page is not in the yard</h1>
      <p className="mt-3 max-w-prose text-muted">The link may be old, or the machine has left the fleet.</p>
      <Link href="/fleet" className="btn btn-primary mt-6">
        See the fleet
      </Link>
    </div>
  );
}
