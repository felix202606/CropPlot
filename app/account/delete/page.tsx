import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Delete your account",
  description: "How to request deletion of your CropPlot account and the data we hold for it by email. We delete the account within 30 days.",
  alternates: { canonical: "/account/delete/" },
};

export default function DeleteAccountPage() {
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent("Delete my CropPlot account")}`;
  return (
    <LegalPage title="Delete your account" updated="November 25, 2026">
      <p>
        You can ask {site.name} to delete the account and the data we hold for it. This page is
        the web link for that request.
      </p>
      <h2>How to ask</h2>
      <ol className="list-decimal space-y-2 pl-6">
        <li>Use the email address that is on the CropPlot account.</li>
        <li>
          Send “Delete my CropPlot account” to{" "}
          <a className="text-leaf-700 underline" href={mailto}>{site.email}</a>.
        </li>
        <li>We delete the account within 30 days and email you when it is done.</li>
      </ol>
      <h2>What is deleted</h2>
      <ul>
        <li>The sign-in account, including the email and any Apple or Google link.</li>
        <li>The Pro status we store for that email.</li>
        <li>Diagnosis photos we still hold for that account.</li>
      </ul>
      <h2>What stays on the phone</h2>
      <p>
        Beds, plants and reminders are stored on the device, not in the account. Deleting the
        account does not erase that garden. Delete the app to remove it from the phone.
      </p>
      <p>
        A subscription bought from Apple or Google is cancelled in that store. Deleting the
        account does not cancel a store subscription by itself.
      </p>
      <p>
        Questions: <Link className="text-leaf-700 underline" href="/support/">Support</Link>
        {" · "}
        <Link className="text-leaf-700 underline" href="/privacy/">Privacy Policy</Link>
      </p>
    </LegalPage>
  );
}
