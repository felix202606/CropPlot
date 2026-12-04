import type { Metadata } from "next";
import { Suspense } from "react";
import { SeasonQuiz } from "@/components/SeasonQuiz";

export const metadata: Metadata = {
  title: "Season Check",
  description:
    "Look up a USDA zone or a listed city and see which of the 30 crops are warm-season or cool-season.",
  alternates: { canonical: "/quiz/" },
  robots: { index: false, follow: true },
};

export default function QuizPage() {
  return (
    <Suspense>
      <SeasonQuiz />
    </Suspense>
  );
}
