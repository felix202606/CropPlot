// Transactional copy sent by Resend from receipts@cropplot.com.
// Edit this file to change what subscribers receive. Brevo templates are the
// marketing drafts (wake-up, trial, seasonal) and are not used on this path.

const INK = "#2b2118";
const LEAF = "#163d23";
const GREEN = "#2e8747";
const PAPER = "#faf7f2";

function shell(preheader: string, headline: string, body: string, action?: { href: string; label: string }) {
  const button = action
    ? `<tr><td style="padding:8px 32px 28px;">
        <a href="${action.href}" style="display:inline-block;background:${GREEN};color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;line-height:1;padding:14px 22px;border-radius:999px;">${action.label}</a>
      </td></tr>`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${headline}</title>
</head>
<body style="margin:0;padding:0;background:${PAPER};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;">
          <tr>
            <td style="padding:28px 32px 0;font-family:Georgia,'Times New Roman',serif;font-size:14px;letter-spacing:0.08em;text-transform:uppercase;color:${GREEN};">CropPlot</td>
          </tr>
          <tr>
            <td style="padding:10px 32px 8px;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;color:${LEAF};">${headline}</td>
          </tr>
          <tr>
            <td style="padding:8px 32px 8px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:${INK};">${body}</td>
          </tr>
          ${button}
          <tr>
            <td style="padding:4px 32px 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#7a6a5c;">
              CropPlot · SPARK X TECHNOLOGY SDN. BHD.<br>
              Questions? <a href="mailto:support@cropplot.com" style="color:${GREEN};">support@cropplot.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function welcomeEmail() {
  return {
    subject: "Welcome to CropPlot Pro! 🌱",
    html: shell(
      "Unlimited beds and unlimited AI disease diagnosis are unlocked.",
      "Welcome to CropPlot Pro! 🌱",
      `<p style="margin:0 0 12px;">Your Pro plan is on. Open the CropPlot app to unlock unlimited bed planning and unlimited AI disease diagnosis.</p>
       <p style="margin:0;">Sign in with the same email you used to subscribe so the app can turn Pro on.</p>`,
      { href: "https://cropplot.com/#download", label: "Open CropPlot" },
    ),
  };
}

export function winbackEmail(redeemUrl: string) {
  return {
    subject: "Wait! Come back to your garden with 20% OFF 🍅",
    html: shell(
      "Annual Pro is $39.99 for the next 7 days, on the website only.",
      "Wait! Come back to your garden with 20% OFF 🍅",
      `<p style="margin:0 0 12px;">Your beds, reminders, and diagnoses can stay with you. Renewal is off, and Pro remains until the period you already paid for ends.</p>
       <p style="margin:0 0 12px;padding:14px 16px;background:#faf7f2;border-radius:12px;"><strong>Exclusive Web Offer: Get Annual Pro for $39.99/yr (20% OFF regular $49.99) — available only on our official website</strong></p>
       <p style="margin:0;">This link works for 7 days and only on cropplot.com. The App Store and Google Play prices stay the same.</p>`,
      { href: redeemUrl, label: "Get Annual Pro for $39.99" },
    ),
  };
}

export function billingEmail() {
  return {
    subject: "Action Required: Your CropPlot Pro payment failed",
    html: shell(
      "Update the payment method so plant reminders are not interrupted.",
      "Action Required: Your CropPlot Pro payment failed",
      `<p style="margin:0 0 12px;">We could not renew CropPlot Pro. Update the card or store payment method you used to subscribe.</p>
       <p style="margin:0;">Until the payment goes through, watering reminders and the rest of the Pro garden can stop. Your beds stay saved.</p>`,
      { href: "https://cropplot.com/account/", label: "Review billing" },
    ),
  };
}
