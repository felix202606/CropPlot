import { PageJsonLd } from "@/components/PageJsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What CropPlot collects in the iPhone and Android apps and on this website, and how to delete an account.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="November 25, 2026">
      <PageJsonLd
        path="/privacy/"
        name="Privacy Policy"
        description="What CropPlot collects in the iPhone and Android apps and on this website, and how to delete an account."
        type="WebPage"
        breadcrumbs={[{ name: "Home", path: "/" }, { name: "Privacy Policy", path: "/privacy/" }]}
      />
      <p>
        This policy covers the {site.name} apps for iPhone and Android, and the website at {site.url}.
        {site.name} is a home garden planner. It is not directed at children under 13.
      </p>
      <p>
        {site.name} is operated by {site.legalName} {site.legalName} is the data controller for the
        personal information described in this policy. Contact:{" "}
        <a className="text-leaf-700 underline" href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>
          Account: your email address, and the name and email Apple or Google share if you use those
          buttons to sign in.
        </li>
        <li>
          Garden: beds, plants, watering dates and treatment notes are stored on the phone. They are
          not uploaded to our servers.
        </li>
        <li>
          Diagnosis photos: a photo is sent to our server only when you ask for a photo diagnosis.
          We use it to return a result. We do not use it to train public models or for advertising.
        </li>
        <li>
          Location: if you allow it, the app uses your approximate location on the phone to request
          the current weather. In the United States that request goes to the National Weather Service.
          We do not keep a location history.
        </li>
        <li>
          Subscription: whether Pro is active. Payments are handled by Apple, Google Play, or Stripe,
          and RevenueCat records which store granted Pro. We do not receive your full card number.
        </li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To sign you in and turn Pro on for that account.</li>
        <li>To show weather and to return a diagnosis you requested.</li>
        <li>To answer support email.</li>
      </ul>
      <p>We do not sell personal information, and the apps do not show third-party ads.</p>
      <h2>Service providers</h2>
      <p>
        Supabase stores accounts. Cloudflare hosts this website and diagnosis files. Apple and Google
        provide optional sign-in and, when you buy there, the subscription charge. RevenueCat records
        the subscription. Stripe processes payments for purchases made on this website. Google provides Google Analytics,
        which measures how this website is used. The US National Weather Service provides the forecast when the
        garden is in the United States.
      </p>
      <h2>How long we keep it</h2>
      <p>
        The account is kept until you delete it. A diagnosis photo is kept only so we can return and
        show that result, and it is deleted with the account. The garden on the phone remains until
        you remove it in the app or delete the app.
      </p>
      <h2>Your choices</h2>
      <p>
        You can request deletion of the account and the data we hold for it at{" "}
        <Link className="text-leaf-700 underline" href="/account/delete/">
          cropplot.com/account/delete
        </Link>
        . You can also email{" "}
        <a className="text-leaf-700 underline" href={`mailto:${site.email}`}>{site.email}</a>.
        Support is at{" "}
        <Link className="text-leaf-700 underline" href="/support/">
          cropplot.com/support
        </Link>
        .
      </p>
    </LegalPage>
  );
}
