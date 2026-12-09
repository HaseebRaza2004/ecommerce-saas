import { KycVerificationFlow } from "@/components/kyc/KycVerificationFlow";

export const instant = false;

export const metadata = {
  title: "Biometric KYC — Commercia Console",
};

export default function KycPage() {
  return <KycVerificationFlow />;
};