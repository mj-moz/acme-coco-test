"use client";

import { createCookieYes } from "@cookieyes/react";
// @ts-ignore
import { es } from "@cookieyes/translations/es";
import { CustomBanner, CustomPreferences, CustomRecallButton } from "./CustomConsentUI";

createCookieYes()
  .mode("self-hosted")
  .backendURL("http://localhost:3001/consent")
  .regulation("GDPR")
  .colorScheme("light")
  .i18n({
    locale: "en"
  })
  .theme({
    primaryColor: "#eb5756",
    backgroundColor: "#222222",
    textColor: "#ffffff",
    mutedTextColor: "#cccccc",
    borderColor: "#444444",
    borderRadius: "8px",
    fontFamily: "'Inter', 'Nunito', 'Poppins', sans-serif",
    widgetPosition: "bottom-right",
  })
  .blockNetwork({
    rules: [{ id: "ga-block", domain: "google-analytics.com", category: "analytics" }],
    logBlockedRequests: true,
  })
  .reloadOnRevoke(true)
  .mount();

export function CookieYesRoot() {
  return (
    <>
      <CustomBanner />
      <CustomPreferences />
      <CustomRecallButton />
    </>
  );
}


