import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BookingFlow } from "@/components/BookingFlow";
import { freeUnits } from "@/lib/availability";
import { toDay } from "@/lib/dates";
import { getMachine, isDepotId } from "@/lib/fleet";
import { validWindow, type RawParams } from "@/lib/search";
import { readDiary } from "@/lib/store";

export const metadata: Metadata = {
  title: "Reserve",
  robots: { index: false },
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

async function Flow({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  await connection();
  const today = toDay(new Date());
  const machine = getMachine(first(params.machine) ?? "");
  const depot = first(params.depot);
  const window = validWindow(first(params.start), first(params.end), today);

  if (!machine) redirect("/fleet");
  if (!window || !isDepotId(depot)) redirect(`/fleet/${machine.slug}`);
  if (freeUnits(machine, window, readDiary(today), depot).length === 0) {
    redirect(`/fleet/${machine.slug}?start=${window.start}&end=${window.end}&depot=${depot}`);
  }

  return <BookingFlow machine={machine} depot={depot} start={window.start} end={window.end} />;
}

export default function BookPage({ searchParams }: PageProps<"/book">) {
  return (
    <div className="container-page pt-8 sm:pt-12">
      <h1 className="text-title">Reserve your hire</h1>
      <Suspense fallback={<div className="skeleton mt-6 h-96" role="status" aria-label="Loading your reservation" />}>
        <Flow searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
