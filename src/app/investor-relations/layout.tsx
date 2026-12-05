import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Investor Relations | EASYFLYNSTAY",
  description:
    "Operational highlights, why invest, and how to contact EASYFLYNSTAY.",
  openGraph: {
    title: "Investor Relations | EASYFLYNSTAY",
    description: "Investor highlights and how to contact EASYFLYNSTAY.",
  },
};

export default function InvestorRelationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
