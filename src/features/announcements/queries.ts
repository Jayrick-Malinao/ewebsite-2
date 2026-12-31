import "server-only";

import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { weekBounds } from "./week";
import { residentName } from "@/features/health-visits/queries";

type SummaryRow = RowDataPacket & {
  total: number;
  this_week: number;
  important: number;
  published: number;
  draft: number;
  archived: number;
};
type RecipientRow = RowDataPacket & { total: number };
export type AnnouncementRow = RowDataPacket & {
  id: number;
  title: string;
  message: string;
  target_type: string;
  min_age: number | null;
  max_age: number | null;
  priority: string;
  status: string;
  published_at: string | null;
  creator: string | null;
  recipients_count: number;
};

export async function getAnnouncements(page: number, today: string) {
  const week = weekBounds(today);
  const [[summary], [recipients], [announcements]] = await Promise.all([
    pool.query<SummaryRow[]>(
      `SELECT COUNT(*) AS total,
        COALESCE(SUM(created_at >= ? AND created_at < ?), 0) AS this_week,
        COALESCE(SUM(priority IN ('Important', 'Urgent')), 0) AS important,
        COALESCE(SUM(status = 'Published'), 0) AS published,
        COALESCE(SUM(status = 'Draft'), 0) AS draft,
        COALESCE(SUM(status = 'Archived'), 0) AS archived
        FROM announcements`,
      [`${week.start} 00:00:00`, `${week.end} 00:00:00`],
    ),
    pool.query<RecipientRow[]>("SELECT COUNT(*) AS total FROM announcement_recipients"),
    pool.query<AnnouncementRow[]>(
      `SELECT a.id, a.title, a.message, a.target_type, a.min_age, a.max_age, a.priority, a.status,
              DATE_FORMAT(a.published_at, '%Y-%m-%d %H:%i:%s') AS published_at, u.name AS creator,
              (SELECT COUNT(*) FROM announcement_recipients ar WHERE ar.announcement_id = a.id) AS recipients_count
         FROM announcements a LEFT JOIN users u ON u.id = a.created_by
        ORDER BY a.created_at DESC, a.id DESC LIMIT ? OFFSET ?`,
      [3, (page - 1) * 3],
    ),
  ]);
  if (!summary[0] || !recipients[0]) throw new Error("Announcement summary query returned no result.");
  return { summary: summary[0], recipientCount: Number(recipients[0].total), announcements };
}

export async function getAnnouncement(id: number) {
  type Delivery = RowDataPacket & { status: string; queue_token: string | null };
  type Resident = RowDataPacket & { first_name: string; middle_name: string | null; last_name: string; suffix: string | null };
  const [rows] = await pool.query<AnnouncementRow[]>(
    `SELECT a.id, a.title, a.message, a.target_type, a.min_age, a.max_age, a.priority, a.status,
            DATE_FORMAT(a.published_at, '%Y-%m-%d %H:%i:%s') AS published_at, u.name AS creator,
            (SELECT COUNT(*) FROM announcement_recipients ar WHERE ar.announcement_id = a.id) AS recipients_count
       FROM announcements a LEFT JOIN users u ON u.id = a.created_by WHERE a.id = ?`, [id],
  );
  const announcement = rows[0];
  if (!announcement) return null;
  const [deliveries] = await pool.query<Delivery[]>("SELECT status, queue_token FROM announcement_sms_deliveries WHERE announcement_id = ?", [id]);
  const [recipients] = announcement.target_type === "specific"
    ? await pool.query<Resident[]>("SELECT r.first_name, r.middle_name, r.last_name, r.suffix FROM announcement_recipients ar JOIN residents r ON r.id = ar.resident_id WHERE ar.announcement_id = ? ORDER BY ar.id", [id])
    : [[] as Resident[]];
  return { announcement, deliveries, recipients: recipients.map(residentName) };
}
