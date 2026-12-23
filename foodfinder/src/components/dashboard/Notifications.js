import Link from "next/link";
import ActionButton from "@/components/common/ActionButton";
import EmptyState from "@/components/common/EmptyState";
import PageTitle from "./PageTitle";
import { listNotifications } from "@/services/notification.service";
import { formatDate, plain } from "@/utils";

export default async function Notifications({ userId }) {
  const items = plain(await listNotifications(userId));
  return (
    <>
      <PageTitle title="Notifications">
        {items.some((n) => !n.read) && <ActionButton url="/api/notifications" success="All marked as read">Mark all read</ActionButton>}
      </PageTitle>
      {!items.length && <EmptyState title="No notifications yet" />}
      <ul className="space-y-2">
        {items.map((n) => (
          <li key={n._id} className={`card flex items-center justify-between gap-3 p-4 ${n.read ? "" : "border-brand/40 bg-brand-soft"}`}>
            <div>
              <Link href={n.link || "#"} className="text-sm font-medium">{n.message}</Link>
              <p className="text-xs text-stone-500">{formatDate(n.createdAt)}</p>
            </div>
            {!n.read && <ActionButton url={`/api/notifications/${n._id}`} success="Marked as read">Mark read</ActionButton>}
          </li>
        ))}
      </ul>
    </>
  );
}
