declare global {
  interface R2Bucket {
    put(key: string, value: ArrayBuffer, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  }
}

export interface Env {
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  STRIPE_PRICE_ID?: string;
  STRIPE_PRICE_MONTHLY?: string;
  STRIPE_PRICE_ANNUAL?: string;
  STRIPE_PORTAL_CONFIGURATION?: string;
  STRIPE_COUPON_WINBACK?: string;
  STRIPE_COUPON_AGENT?: string;
  WINBACK_TOKEN_SECRET?: string;
  // Resend transactional mail from receipts@cropplot.com.
  RESEND_API_KEY?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  DIAGNOSES?: R2Bucket;
  GEMINI_API_KEY?: string;

  // RevenueCat sends this exact string in the Authorization header; we compare
  // against it to authenticate the webhook.
  REVENUECAT_WEBHOOK_AUTH?: string;

  // Brevo (email) — a REST API key plus the verified sender identity.
  BREVO_API_KEY?: string;
  BREVO_SENDER_EMAIL?: string;
  BREVO_SENDER_NAME?: string;

  // Firebase Cloud Messaging (push) service account for the FCM v1 API.
  FCM_PROJECT_ID?: string;
  FCM_CLIENT_EMAIL?: string;
  FCM_PRIVATE_KEY?: string;
}
