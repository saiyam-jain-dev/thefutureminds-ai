import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "TheFutureMinds.ai | 1:1 Career Mentorship with AI & Tech Experts",
  description:
    "Connect with 129+ vetted engineers, AI/ML leads, and product mentors on TheFutureMinds.ai. Book 1:1 sessions, access AI job portals, and accelerate your tech career.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#FAFBFD] text-slate-900">
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
