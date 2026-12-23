import SmartForm from "@/components/forms/SmartForm";
import { PRICE_RANGES, WEEKDAYS } from "@/constants";
import { categoryOptions } from "@/services/category.service";

export default async function RestaurantForm({ restaurant }) {
  const fields = [
    { name: "name", label: "Restaurant name", required: true, maxLength: 80 },
    { name: "description", label: "Description (at least 20 characters)", type: "textarea", required: true, minLength: 20 },
    { name: "logo", label: "Logo", type: "image" },
    { name: "coverImage", label: "Cover photo", type: "image" },
    { name: "gallery", label: "Gallery (up to 12)", type: "images", max: 12 },
    { name: "categories", label: "Categories (up to 6)", type: "multicheck", options: await categoryOptions() },
    { name: "address", label: "Full address", required: true },
    { name: "city", label: "City", required: true },
    { name: "area", label: "Area", required: true },
    { name: "location", type: "location" },
    { name: "phone", label: "Phone number", type: "tel", required: true },
    { name: "email", label: "Business email", type: "email", required: true },
    { name: "openingTime", label: "Opens at", type: "time", required: true },
    { name: "closingTime", label: "Closes at", type: "time", required: true, hint: "Same as opening time means open 24 hours." },
    { name: "closedDay", label: "Weekly closing day", type: "select", options: [{ value: -1, label: "Open every day" }, ...WEEKDAYS.map((label, value) => ({ value, label }))] },
    { name: "priceRange", label: "Price range", type: "select", options: PRICE_RANGES.map((p) => ({ value: p.value, label: p.label })) },
  ];
  const initial = restaurant && {
    ...Object.fromEntries(fields.filter((f) => restaurant[f.name] !== undefined).map((f) => [f.name, restaurant[f.name]])),
    categories: restaurant.categories.map(String),
    longitude: restaurant.location.coordinates[0],
    latitude: restaurant.location.coordinates[1],
  };
  if (initial) delete initial.location;
  return (
    <SmartForm className="card p-5" fields={fields} initial={initial || {}}
      url={restaurant ? `/api/restaurants/${restaurant._id}` : "/api/restaurants"} method={restaurant ? "PUT" : "POST"}
      submitLabel={restaurant ? "Save changes" : "Submit for approval"} success={restaurant ? "Listing updated" : "Submitted for approval"} />
  );
}
