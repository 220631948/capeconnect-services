import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "CapeConnect Services — Cape Town's Micro-Service Marketplace",
  description:
    "Connect with trusted local service providers in Cape Town. Plumbers, electricians, tutors, cleaners, gardeners and more. Book instantly, pay safely, build community.",
  keywords: ["Cape Town", "services", "marketplace", "plumber", "electrician", "tutor", "township"],
  openGraph: {
    title: "CapeConnect Services",
    description: "Cape Town's trusted micro-service marketplace",
    type: "website",
    locale: "en_ZA",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en-ZA">
        <body className="min-h-screen bg-background font-body antialiased">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
