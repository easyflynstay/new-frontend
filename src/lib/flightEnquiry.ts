export interface FlightSearchDetails {
  origin: string;
  destination: string;
  originDisplay?: string;
  destinationDisplay?: string;
  departure: string;
  returnDate?: string;
  passengers: string;
  cabin: string;
  tripType: "round" | "oneway";
  scope?: "domestic" | "international";
}

export function formatFlightRoute(details: FlightSearchDetails): string {
  const from = details.originDisplay?.trim() || details.origin;
  const to = details.destinationDisplay?.trim() || details.destination;
  return `${from} → ${to}`;
}
