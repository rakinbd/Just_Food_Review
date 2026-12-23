import { Notification } from "@/models";

export async function notify(user, message, link = "", key) {
  if (!key) return Notification.create({ user, message, link });
  return Notification.updateOne({ user, key }, { $setOnInsert: { message, link, read: false } }, { upsert: true });
}

export const listNotifications = (userId) => Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(50).lean();
export const unreadCount = (userId) => Notification.countDocuments({ user: userId, read: false });
export const markRead = (userId, id) => Notification.updateMany({ user: userId, ...(id && { _id: id }) }, { read: true });
