export const TARGETS: Record<string, string> = {
  specific: "Specific Resident", senior: "Senior Citizens", children: "Children",
  pregnant: "Pregnant Residents", postnatal: "Postnatal Residents", maternal_care: "Maternal Care",
  immunization: "Immunization", general: "All Active Residents", age_bracket: "Age Bracket",
};
export function targetLabel(target: string): string {
  return TARGETS[target] ?? target.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
export function smsStatus(deliveries: { status: string; queue_token: string | null }[]): string {
  if (!deliveries.length) return "Published";
  const delivered = deliveries.filter((delivery) => delivery.status === "Delivered").length;
  if (delivered === deliveries.length) return "Sent";
  if (delivered > 0) return "Partially Sent";
  if (deliveries.some((delivery) => delivery.status === "Pending" || delivery.status === "Unknown" || (delivery.status === "Prepared" && delivery.queue_token !== null))) return "Sent";
  return deliveries.every((delivery) => delivery.status === "Failed") ? "Failed" : "Published";
}
