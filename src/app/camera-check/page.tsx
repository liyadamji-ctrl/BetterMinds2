import type { Metadata } from "next";
import { CameraCheck } from "@/features/interview/components/CameraCheck";

export const metadata: Metadata = { robots: { index: false } };

/** The iPhone app shows this page during practice interviews. It holds no personal data. */
export default function CameraCheckPage() {
  return <CameraCheck />;
}
