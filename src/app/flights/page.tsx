"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FlightSearchEnquiryModal } from "@/components/flights/FlightSearchEnquiryModal";
import type { FlightSearchDetails } from "@/lib/flightEnquiry";

function buildSearchFromParams(searchParams: URLSearchParams): FlightSearchDetails | null {
  const origin = (searchParams.get("origin") || "").trim().toUpperCase();
  const destination = (searchParams.get("destination") || "").trim().toUpperCase();
  const departure = (searchParams.get("departure") || "").trim();
  const returnDate = (searchParams.get("return") || "").trim();
  const passengers = searchParams.get("passengers") || "1";
  const cabin = searchParams.get("cabin") || "economy";
  const scope = searchParams.get("scope") || "";

  if (!origin || !destination || !departure) return null;
  if (origin.length !== 3 || destination.length !== 3) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(departure)) return null;
  if (returnDate && !/^\d{4}-\d{2}-\d{2}$/.test(returnDate)) return null;

  return {
    origin,
    destination,
    originDisplay: origin,
    destinationDisplay: destination,
    departure,
    returnDate: returnDate || undefined,
    passengers,
    cabin,
    tripType: returnDate ? "round" : "oneway",
    scope: scope === "domestic" || scope === "international" ? scope : undefined,
  };
}

/**
 * Live flight results are frozen while Amadeus is unavailable.
 * This page only hosts the enquiry modal; dismiss/cancel returns home.
 */
function FlightsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquirySearch, setEnquirySearch] = useState<FlightSearchDetails | null>(null);

  const goHome = useCallback(() => {
    setEnquiryOpen(false);
    router.replace("/");
  }, [router]);

  useEffect(() => {
    const details = buildSearchFromParams(searchParams);
    if (!details) {
      router.replace("/");
      return;
    }
    setEnquirySearch(details);
    setEnquiryOpen(true);
  }, [searchParams, router]);

  return (
    <div className="min-h-screen bg-muted/40" aria-busy={!enquiryOpen}>
      <FlightSearchEnquiryModal open={enquiryOpen} search={enquirySearch} onClose={goHome} />
    </div>
  );
}

export default function FlightsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-muted/30">
          <div className="h-10 w-10 border-4 border-muted border-t-accent animate-spin rounded-full" />
        </div>
      }
    >
      <FlightsContent />
    </Suspense>
  );
}
