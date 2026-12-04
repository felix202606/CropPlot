import { PageJsonLd } from "@/components/PageJsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Support",
  description: "Contact CropPlot about the iPhone app, the Android app, subscriptions, and account deletion.",
  alternates: { canonical: "/support/" },
};

export default function SupportPage() {
  return (
    <LegalPage title="Support" updated="November 25, 2026">
      <PageJsonLd
        path="/support/"
        name="Support"
        description="Contact CropPlot about the iPhone app, the Android app, subscriptions, and account deletion."
        type="WebPage"
        breadcrumbs={[{ name: "Home", path: "/" }, { name: "Support", path: "/support/" }]}
      />
      <p>
        {site.name} is the garden planner for iPhone and Android. Email{" "}
        <a className="text-leaf-700 underline" href={`mailto:${site.email}`}>{site.email}</a> and
        include the email address on the account. We reply from that inbox.
      </p>
      <p>{site.name} is operated by {site.legalName}</p>
      <h2>We can help with</h2>
      <ul>
        <li>Signing in with email, Apple, or Google.</li>
        <li>A Pro subscription bought on the App Store, Google Play, or this website.</li>
        <li>A photo diagnosis that failed to return a result.</li>
        <li>Deleting an account.</li>
      </ul>
      <h2>Subscriptions</h2>
      <p>
        An App Store subscription is managed in Settings, then Apple ID, then Subscriptions. A
        Google Play subscription is managed in the Play Store under Payments and subscriptions.
        A subscription bought on this website is cancelled by email.
      </p>
      <h2>Policies</h2>
      <p>
        <Link className="text-leaf-700 underline" href="/privacy/">Privacy Policy</Link>
        {" · "}
        <Link className="text-leaf-700 underline" href="/terms/">Terms of Service</Link>
        {" · "}
        <Link className="text-leaf-700 underline" href="/account/delete/">Delete account</Link>
      </p>
    </LegalPage>
  );
}
