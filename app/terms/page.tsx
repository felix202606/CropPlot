import { PageJsonLd } from "@/components/PageJsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "CropPlot terms, including monthly and annual Pro on Apple, Google Play, and this website.",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="November 25, 2026">
      <PageJsonLd
        path="/terms/"
        name="Terms of Service"
        description="CropPlot terms, including monthly and annual Pro on Apple, Google Play, and this website."
        type="WebPage"
        breadcrumbs={[{ name: "Home", path: "/" }, { name: "Terms of Service", path: "/terms/" }]}
      />
      <p>
        {site.name} is operated by {site.legalName} In these terms, &quot;we&quot; and &quot;us&quot;
        mean {site.legalName}
      </p>
      <p>By using {site.name} you agree to these terms. The privacy policy is at{" "}
        <Link className="text-leaf-700 underline" href="/privacy/">cropplot.com/privacy</Link>.
      </p>
      <h2>The service</h2>
      <p>
        The free app includes 2 garden beds, guides for 30 crops, watering reminders, a harvest
        countdown, a companion layout and a symptom checker. Pro adds more beds and photo diagnosis.
        Beds and plants are stored on the phone.
      </p>
      <h2>Pro subscription</h2>
      <p>
        {site.name} Pro is an auto-renewing subscription. Monthly is $9.99 USD and renews each month.
        Annual is $49.99 USD and renews each year. In the App Store or Google Play, the price is the
        one shown there. A subscription renews unless you cancel at least 24 hours before the current
        period ends. Cancelling keeps Pro until that period ends.
      </p>
      <p>
        If you buy Pro in the iPhone app, Apple charges your Apple ID. Manage or cancel it in
        Settings, then Apple ID, then Subscriptions.
      </p>
      <p>
        If you buy Pro in the Android app, Google Play charges your Google account. Manage or cancel
        it in the Google Play app under Payments and subscriptions.
      </p>
      <p>
        Website checkout is not open. When it opens, Stripe charges the card you enter and RevenueCat
        records the subscription. Email{" "}
        <a className="text-leaf-700 underline" href={`mailto:${site.email}`}>{site.email}</a> to
        cancel that subscription.
      </p>
      <h2>Advice</h2>
      <p>
        Guides, companion notes and diagnoses are general information. They can be wrong, and they
        are not a substitute for local agricultural advice. Follow the label on any spray you use.
      </p>
      <h2>Your content</h2>
      <p>
        You own the garden data and photos you add. You let us store and process a diagnosis photo
        only to provide that result.
      </p>
      <h2>Contact</h2>
      <p>
        Questions and account deletion:{" "}
        <a className="text-leaf-700 underline" href={`mailto:${site.email}`}>{site.email}</a>.
        The support page is{" "}
        <Link className="text-leaf-700 underline" href="/support/">cropplot.com/support</Link>.
      </p>
    </LegalPage>
  );
}
