"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AnimatedModal } from "@/components/ui/animated-modal";
import { ALL_CABIN_OPTIONS } from "@/components/flights/flight-search-fields";
import { filterDigitsOnly } from "@/lib/input-filters";
import { getAxiosErrorMessage } from "@/lib/api";
import { formatFlightRoute, type FlightSearchDetails } from "@/lib/flightEnquiry";
import { submitFlightEnquiry } from "@/services/booking";

const PHONE_DIGIT_MAX = 15;
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".pdf"];

type Props = {
  open: boolean;
  search: FlightSearchDetails | null;
  onClose: () => void;
};

function cabinLabel(value: string): string {
  return ALL_CABIN_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

function formatDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function FlightSearchEnquiryModal({ open, search, onClose }: Props) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [competitorPrice, setCompetitorPrice] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [reference, setReference] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setSent(false);
      setReference("");
      setError(null);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
      setCompetitorPrice("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [open]);

  useEffect(() => {
    if (open && panelRef.current && !sent) {
      const el = panelRef.current.querySelector<HTMLElement>("input:not([type='hidden']):not([readonly])");
      el?.focus();
    }
  }, [open, sent]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (!picked) {
      setFile(null);
      return;
    }
    const ext = `.${picked.name.split(".").pop()?.toLowerCase() ?? ""}`;
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setError(`Allowed formats: ${ALLOWED_EXTENSIONS.join(", ")}`);
      setFile(null);
      e.target.value = "";
      return;
    }
    if (picked.size > 10 * 1024 * 1024) {
      setError("File too large (max 10 MB).");
      setFile(null);
      e.target.value = "";
      return;
    }
    setError(null);
    setFile(picked);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search) return;
    setError(null);
    setSending(true);
    try {
      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("email", email.trim());
      fd.append("phone", phone.trim());
      fd.append("origin", search.origin.trim());
      fd.append("destination", search.destination.trim());
      fd.append("departure", search.departure.trim());
      if (search.returnDate?.trim()) fd.append("return_date", search.returnDate.trim());
      fd.append("passengers", search.passengers);
      fd.append("cabin", search.cabin);
      fd.append("trip_type", search.tripType === "round" ? "Round trip" : "One way");
      if (search.scope) fd.append("scope", search.scope);
      if (message.trim()) fd.append("message", message.trim());
      if (competitorPrice.trim()) fd.append("competitor_price", competitorPrice.trim());
      if (file) fd.append("file", file);

      const res = await submitFlightEnquiry(fd);
      setReference(res.reference);
      setSent(true);
    } catch (err) {
      setError(getAxiosErrorMessage(err, "Failed to submit enquiry. Please try again."));
    } finally {
      setSending(false);
    }
  };

  const routeLabel = search ? formatFlightRoute(search) : "";

  return (
    <AnimatedModal open={open} onClose={onClose} panelRef={panelRef} labelledBy={titleId}>
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-3 sm:px-6 sm:py-3.5">
        <div className="min-w-0 pr-2">
          <h2 id={titleId} className="font-heading text-base font-semibold text-foreground sm:text-lg">
            Request a Flight Quote
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Share your details and our team will find the best fare for you.
          </p>
        </div>
        <button
          type="button"
          className="shrink-0 p-2 text-muted-foreground hover:text-foreground leading-none text-xl transition-colors"
          aria-label="Close"
          onClick={onClose}
        >
          ×
        </button>
      </div>

      <div className="max-h-[min(72vh,640px)] overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div
              key="enquiry-sent"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <p className="text-sm text-muted-foreground">
                Thank you{reference ? ` (ref. ${reference})` : ""}. Your enquiry has been sent to our travel team.
                We will email you shortly with the best available fare.
              </p>
              <Button type="button" className="mt-5 rounded-none" variant="outline" onClick={onClose}>
                Close
              </Button>
            </motion.div>
          ) : (
            <motion.form
              key="enquiry-form"
              onSubmit={handleSubmit}
              className="space-y-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {search && (
                <div className="rounded-sm border border-border bg-muted/40 px-3 py-3 text-sm">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Your search</p>
                  <p className="mt-1 font-semibold text-foreground">{routeLabel}</p>
                  <dl className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                    <div>
                      <dt className="inline font-medium text-foreground">Departure: </dt>
                      <dd className="inline">{formatDate(search.departure)}</dd>
                    </div>
                    {search.returnDate ? (
                      <div>
                        <dt className="inline font-medium text-foreground">Return: </dt>
                        <dd className="inline">{formatDate(search.returnDate)}</dd>
                      </div>
                    ) : null}
                    <div>
                      <dt className="inline font-medium text-foreground">Trip: </dt>
                      <dd className="inline">{search.tripType === "round" ? "Round trip" : "One way"}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-foreground">Passengers: </dt>
                      <dd className="inline">{search.passengers}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-foreground">Cabin: </dt>
                      <dd className="inline">{cabinLabel(search.cabin)}</dd>
                    </div>
                    {search.scope ? (
                      <div>
                        <dt className="inline font-medium text-foreground">Scope: </dt>
                        <dd className="inline capitalize">{search.scope}</dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
              )}

              <div className="space-y-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Contact details
                </p>
                <div>
                  <Label htmlFor="flight-enquiry-name">Full name</Label>
                  <Input
                    id="flight-enquiry-name"
                    className="mt-1 h-9"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                  />
                </div>
                <div>
                  <Label htmlFor="flight-enquiry-phone">Mobile number</Label>
                  <Input
                    id="flight-enquiry-phone"
                    type="tel"
                    inputMode="numeric"
                    className="mt-1 h-9"
                    value={phone}
                    onChange={(e) => setPhone(filterDigitsOnly(e.target.value, PHONE_DIGIT_MAX))}
                    required
                    autoComplete="tel"
                  />
                </div>
                <div>
                  <Label htmlFor="flight-enquiry-email">Email</Label>
                  <Input
                    id="flight-enquiry-email"
                    type="email"
                    className="mt-1 h-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Found a lower price? (optional)
                </p>
                <div>
                  <Label htmlFor="flight-enquiry-price">Best price elsewhere</Label>
                  <Input
                    id="flight-enquiry-price"
                    className="mt-1 h-9"
                    placeholder="e.g. ₹45,000 on another site"
                    value={competitorPrice}
                    onChange={(e) => setCompetitorPrice(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="flight-enquiry-screenshot">Upload screenshot</Label>
                  <Input
                    id="flight-enquiry-screenshot"
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    className="mt-1 h-9 cursor-pointer text-sm file:mr-3 file:border-0 file:bg-muted file:px-3 file:py-1 file:text-xs file:font-semibold"
                    onChange={handleFileChange}
                  />
                  <p className="mt-1 text-xs text-muted-foreground">JPG, PNG, WebP or PDF · max 10 MB</p>
                </div>
              </div>

              <div>
                <Label htmlFor="flight-enquiry-message">Additional notes (optional)</Label>
                <textarea
                  id="flight-enquiry-message"
                  rows={3}
                  className="mt-1 w-full resize-y rounded-sm border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Preferred airline, flexible dates, special requests…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button type="submit" disabled={sending || !search} className="rounded-none bg-accent text-accent-foreground">
                  {sending ? "Submitting…" : "Submit enquiry"}
                </Button>
                <Button type="button" variant="outline" className="rounded-none" onClick={onClose}>
                  Cancel
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </AnimatedModal>
  );
}
