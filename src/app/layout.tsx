import TooltipLayer from "@/components/ui/TooltipLayer";
import ScrollRestore from "@/components/ui/ScrollRestore";
import MenuDismiss from "@/components/users/MenuDismiss";
import type { Metadata } from "next";
import "./globals.css";
import "@/styles/neumorphic-standard.css";
import "@/styles/neumorphic-typography.css";

export const metadata: Metadata = {
  title: "Barangay Esperanza Health Center",
  description:
    "Barangay Esperanza Health Center Records Management System, Pilar, Sorsogon.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <MenuDismiss />
        <ScrollRestore />
        <TooltipLayer />{children}</body>
    </html>
  );
}