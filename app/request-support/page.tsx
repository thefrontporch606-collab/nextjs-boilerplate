import type { Metadata } from "next";
import { RequestSupportForm } from "./request-support-form";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Veteran Assistance & Support Application",
  description:
    "Complete this intake with your contact details, service background, and the support you’re requesting; submission does not guarantee assistance.",
};

export default function RequestSupportPage() {
  return <RequestSupportForm />;
}
