import PageTitle from "@/components/dashboard/PageTitle";
import SmartForm from "@/components/forms/SmartForm";
import ActionButton from "@/components/common/ActionButton";
import { requirePageUser } from "@/lib/auth";
import { listCategories } from "@/services/category.service";

const FIELDS = [{ name: "name", label: "Name", required: true }, { name: "image", label: "Image (optional)", type: "image" }];

export default async function Page() {
  await requirePageUser("admin");
  const categories = await listCategories();
  return (
    <>
      <PageTitle title="Categories" />
      <SmartForm className="card mb-6 p-4" url="/api/admin/categories" fields={FIELDS} submitLabel="Add category" success="Category added" resetOnSuccess />
      <ul className="space-y-2">
        {categories.map((c) => (
          <li key={c._id} className="card p-3">
            <details>
              <summary className="cursor-pointer text-sm font-medium">{c.name}</summary>
              <SmartForm className="mt-3" url={`/api/admin/categories/${c._id}`} method="PUT" fields={FIELDS} initial={{ name: c.name, image: c.image }} />
              <div className="mt-2"><ActionButton url={`/api/admin/categories/${c._id}`} method="DELETE" confirm={`Delete ${c.name}?`} className="btn-danger">Delete</ActionButton></div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
