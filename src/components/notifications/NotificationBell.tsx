import { getDateFormat } from "@/features/settings/date-format";
import { getNotifications } from "@/features/notifications/queries";
import { getSession } from "@/lib/session";
import { Suspense } from "react";
import NotificationBellClient from "./NotificationBellClient";
import "@/styles/notification-bell.css";

export default async function NotificationBell() {
  const session = await getSession();
  if (!session || !["System Administrator", "Official", "Health Worker"].includes(session.role)) return null;
  const { notifications, unread } = await getNotifications(session.userId, 1, 20);
  const items = notifications.map((item) => ({
    id: item.id,
    title: typeof item.data.title === "string" ? item.data.title : "System Notification",
    message: typeof item.data.message === "string" ? item.data.message : "A notification requires your attention.",
    isUnread: item.isUnread,
    createdAt: item.createdAt,
  }));
  const dateFormat = await getDateFormat();
  return <Suspense fallback={null}><NotificationBellClient items={items} unread={unread} dateFormat={dateFormat} /></Suspense>;
}
