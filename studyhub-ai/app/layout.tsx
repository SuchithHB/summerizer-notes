import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "StudyHub AI — Smart Study Assistant for Students",
  description:
    "AI-powered study assistant that summarizes notes, answers questions from your notes, generates flashcards, and gives data-backed placement tips using real Kaggle campus recruitment data.",
  keywords: ["study assistant", "AI notes", "flashcards", "placement tips", "student tool"],
  openGraph: {
    title: "StudyHub AI",
    description: "Summarize · Ask · Flashcards · Placement Tips powered by AI",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
