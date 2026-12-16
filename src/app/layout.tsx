import type { Metadata } from "next";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource-variable/caveat";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import "./school.css";
import "./library.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
export const metadata: Metadata = {
  title: {
    default: "The Future Minds | Developer roadmaps and free learning resources",
    template: "%s | The Future Minds",
  },
  description:
    "Explore free developer roadmaps, coding notes, interview questions, aptitude tests and entry-level jobs for students and freshers.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
