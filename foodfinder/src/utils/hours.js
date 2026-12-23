const TIME_ZONE = process.env.APP_TIMEZONE || "Asia/Dhaka";

export function localNow(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(date).map((p) => [p.type, p.value]),
  );
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  return { day, time: `${parts.hour}:${parts.minute}` };
}

export const localDateKey = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(date);

export function isOpenNow({ openingTime, closingTime, closedDay }, now = localNow()) {
  const yesterday = (now.day + 6) % 7;
  if (openingTime === closingTime) return closedDay !== now.day; // open 24 hours
  if (openingTime < closingTime) return closedDay !== now.day && now.time >= openingTime && now.time < closingTime;
  return (closedDay !== now.day && now.time >= openingTime) || (closedDay !== yesterday && now.time < closingTime);
}

/** MongoDB expression equivalent of isOpenNow, for filtering in queries. */
export function openNowExpression(now = localNow()) {
  const notClosed = (day) => ({ $ne: ["$closedDay", day] });
  const started = { $gte: [now.time, "$openingTime"] };
  const notEnded = { $lt: [now.time, "$closingTime"] };
  return {
    $switch: {
      branches: [
        { case: { $eq: ["$openingTime", "$closingTime"] }, then: notClosed(now.day) },
        { case: { $lt: ["$openingTime", "$closingTime"] }, then: { $and: [notClosed(now.day), started, notEnded] } },
      ],
      default: { $or: [{ $and: [notClosed(now.day), started] }, { $and: [notClosed((now.day + 6) % 7), notEnded] }] },
    },
  };
}
