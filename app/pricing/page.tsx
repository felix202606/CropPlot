import { PageJsonLd } from "@/components/PageJsonLd";
import type { Metadata } from "next";
import { Pricing } from "@/components/Pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "CropPlot is free for 2 beds and 30 crops. Pro is $9.99/month or $49.99/year.",
  alternates: { canonical: "/pricing/" },
};

export default function PricingPage() {
  return (
    <section className="px-5 py-20">
      <PageJsonLd
        path="/pricing/"
        name="CropPlot Pricing"
        description="CropPlot is free for 2 beds and 30 crops. Pro is $9.99/month or $49.99/year."
        type="WebPage"
        breadcrumbs={[{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing/" }]}
      />
      <h1 className="text-center font-display text-5xl font-semibold text-leaf-900">Pricing</h1>
      <p className="mx-auto mt-4 mb-14 max-w-xl text-center text-soil-900/70">
        Two beds and 30 crops are free. Pro adds more beds and photo diagnosis.
      </p>
      <Pricing />
    </section>
  );
}
