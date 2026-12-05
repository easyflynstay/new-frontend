"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionReveal } from "@/components/ui/section-reveal";
import { filterDigitsOnly } from "@/lib/input-filters";

const CONTACT_PHONE_DIGIT_MAX = 15;

const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "";
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "";

export default function ContactPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      setError(
        "Contact form is not configured. Add NEXT_PUBLIC_EMAILJS_SERVICE_ID, NEXT_PUBLIC_EMAILJS_TEMPLATE_ID, and NEXT_PUBLIC_EMAILJS_PUBLIC_KEY to the frontend .env.local, then restart the dev server (or rebuild and redeploy for production)."
      );
      return;
    }
    setError(null);
    setSending(true);
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: `${firstName.trim()} ${lastName.trim()}`.trim() || "Contact form",
          from_email: email.trim(),
          phone: phone.trim(),
          message: message.trim(),
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
      setSent(true);
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setError((err as Error).message || "Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative h-64 overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1521295121783-8a321d551ad2?w=1920&h=400&fit=crop"
            alt="Customer service"
            fill
            className="object-cover"
          />
          <div className="hero-overlay absolute inset-0" />
          <div className="relative flex h-full items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center text-white"
            >
              <h1 className="font-heading text-4xl font-bold">Get in Touch</h1>
              <p className="mt-2 text-white/80">We&apos;re here to help with your travel needs.</p>
            </motion.div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-16">
          <div className="grid gap-12 md:grid-cols-2">
            {/* Contact info */}
            <SectionReveal>
              <h2 className="font-heading text-2xl font-semibold text-foreground">Contact Information</h2>
              <p className="mt-2 text-muted-foreground">
                Send us a message using the form. Our team is available 24/7 and will get back to you.
              </p>
              <div className="mt-8 relative h-48 overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=250&fit=crop"
                  alt="Office"
                  fill
                  className="object-cover"
                />
              </div>
            </SectionReveal>

            {/* Form */}
            <SectionReveal>
              <Card className="border-2 overflow-hidden">
                <CardHeader className="bg-primary text-white">
                  <h2 className="font-heading text-lg font-semibold">Send us a message</h2>
                </CardHeader>
                <CardContent className="space-y-4 p-6">
                  {sent && (
                    <div className="rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-3 text-sm">
                      Thank you! Your message has been sent. We&apos;ll get back to you soon.
                    </div>
                  )}
                  {error && (
                    <div className="rounded-lg bg-red-50 text-red-700 border border-red-200 px-4 py-3 text-sm">
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div><Label htmlFor="contact-first">First name</Label><Input id="contact-first" className="mt-1" value={firstName} onChange={(e) => setFirstName(e.target.value)} /></div>
                      <div><Label htmlFor="contact-last">Last name</Label><Input id="contact-last" className="mt-1" value={lastName} onChange={(e) => setLastName(e.target.value)} /></div>
                    </div>
                    <div><Label htmlFor="contact-email">Email</Label><Input id="contact-email" type="email" className="mt-1" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
                    <div><Label htmlFor="contact-phone">Phone</Label><Input id="contact-phone" type="tel" inputMode="numeric" className="mt-1" value={phone} onChange={(e) => setPhone(filterDigitsOnly(e.target.value, CONTACT_PHONE_DIGIT_MAX))} /></div>
                    <div>
                      <Label htmlFor="contact-message">Message</Label>
                      <textarea
                        id="contact-message"
                        className="mt-1 w-full border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[120px] rounded-md"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" variant="accent" className="w-full text-primary" disabled={sending}>
                      {sending ? "Sending…" : "Send Message"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </SectionReveal>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
