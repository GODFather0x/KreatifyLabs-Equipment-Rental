import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmation } from "@/components/Confirmation";

export const metadata: Metadata = {
  title: "Reservation confirmed",
  robots: { index: false },
};

async function Details({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const reference = /^FRW-[A-Z2-9]{6}$/.test(ref) ? ref : "unknown";
  return <Confirmation reference={reference} />;
}

export default function BookingPage({ params }: PageProps<"/booking/[ref]">) {
  return (
    <div className="container-page pt-8 sm:pt-12">
      <Suspense fallback={<div className="skeleton mt-8 h-96" role="status" aria-label="Loading your reservation" />}>
        <Details params={params} />
      </Suspense>
    </div>
  );
}
