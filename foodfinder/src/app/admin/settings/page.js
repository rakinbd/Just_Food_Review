import PageTitle from "@/components/dashboard/PageTitle";
import SmartForm from "@/components/forms/SmartForm";
import { requirePageUser } from "@/lib/auth";
import { Setting, ContactMessage } from "@/models";
import { formatDate } from "@/utils";

export default async function Page() {
  await requirePageUser("admin");
  const [settings, messages] = await Promise.all([Setting.findOne().lean(), ContactMessage.find().sort({ createdAt: -1 }).limit(30).lean()]);
  return (
    <>
      <PageTitle title="Platform settings" />
      <SmartForm className="card p-5" url="/api/admin/settings" method="PUT"
        initial={{ registrationOpen: settings?.registrationOpen ?? true, checkInRadius: settings?.checkInRadius ?? 150, contactEmail: settings?.contactEmail ?? "" }}
        fields={[
          { name: "registrationOpen", label: "Allow new registrations", type: "checkbox" },
          { name: "checkInRadius", label: "Check-in radius (metres)", type: "number", min: 30, max: 1000 },
          { name: "contactEmail", label: "Public contact email", type: "email" },
        ]} />
      <h2 className="mt-8 mb-3 text-lg">Contact messages</h2>
      <ul className="space-y-2">
        {messages.map((m) => <li key={String(m._id)} className="card p-3 text-sm"><b>{m.name}</b> · {m.email} · {formatDate(m.createdAt)}<p>{m.message}</p></li>)}
        {!messages.length && <li className="text-sm text-stone-500">No messages</li>}
      </ul>
    </>
  );
}
