"use client";

import { useRouter } from "next/navigation";

export default function ReportBackButton() {
  const router = useRouter();

  function goBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  return (
    <button type="button" className="reports-button reports-back-link" onClick={goBack}>
      Back
    </button>
  );
}
