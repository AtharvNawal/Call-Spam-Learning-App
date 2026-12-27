// Official advice behind the warning signs, read on 27 December 2026.
// Payment and Electricity have none: we did not find an official page that says it.
import type { CallType } from "./calls.ts";

export type Source = { who: string; url: string };

const BOOKLET = "https://www.rbi.org.in/Scripts/FS_PressRelease.aspx?prid=53372"; // links to the BE(A)WARE booklet

export const SOURCES: Partial<Record<CallType, Source>> = {
  bank: { who: "RBI", url: "https://www.rbi.org.in/scripts/FS_PressRelease.aspx?prid=53185" },
  ref: { who: "NPCI", url: "https://npci.org.in/what-we-do/upi/upi-safety-shield" },
  del: { who: "PIB Fact Check", url: "https://www.newsonair.gov.in/govt-debunks-sms-from-india-post-asking-people-to-update-their-address" },
  job: { who: "RBI", url: BOOKLET },
  win: { who: "RBI", url: BOOKLET },
  case: { who: "PIB, Ministry of Home Affairs", url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2020570" },
  fam: { who: "Gujarat Police", url: "https://gujaratcybercrime.org/Fake_Identity_Fraud_Awareness.pdf" },
  inv: { who: "SEBI", url: "https://investor.sebi.gov.in/spot-any-scam.html" },
};
