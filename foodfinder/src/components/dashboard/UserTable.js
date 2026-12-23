import ActionButton from "@/components/common/ActionButton";
import EmptyState from "@/components/common/EmptyState";
import PageTitle from "./PageTitle";
import { searchUsers } from "@/services/admin.service";
import { formatDate } from "@/utils";

export default async function UserTable({ title, role, q }) {
  const users = await searchUsers({ role, q });
  return (
    <>
      <PageTitle title={title}>
        <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Name or email" aria-label="Search" className="field mt-0" /><button className="btn-secondary">Search</button></form>
      </PageTitle>
      {!users.length && <EmptyState title="No accounts found" />}
      <ul className="space-y-2">
        {users.map((u) => (
          <li key={String(u._id)} className="card flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
            <span><b>{u.name}</b> · {u.email} · {u.role} · joined {formatDate(u.createdAt)} {u.suspended && <span className="chip bg-red-100 text-red-800">Suspended</span>}</span>
            {u.role !== "admin" && (
              <ActionButton url={`/api/admin/users/${u._id}`} body={{ action: u.suspended ? "unsuspend" : "suspend" }} confirm={`${u.suspended ? "Unsuspend" : "Suspend"} ${u.name}?`}
                className={u.suspended ? "btn-secondary" : "btn-danger"}>{u.suspended ? "Unsuspend" : "Suspend"}</ActionButton>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
