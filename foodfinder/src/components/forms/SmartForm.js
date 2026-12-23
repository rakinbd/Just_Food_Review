"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAction } from "@/hooks/useAction";
import ImageInput from "./ImageInput";
import LocationPicker from "./LocationPicker";

const EMPTY = { checkbox: false, multicheck: [], images: [], select: "" };

/** A data-driven form: describe the fields, get a validated JSON submit (Zod runs on the server). */
export default function SmartForm({ fields, url, method = "POST", initial = {}, submitLabel = "Save", success = "Saved", redirect, resetOnSuccess = false, className = "" }) {
  const blank = () => Object.fromEntries(
    fields.flatMap((f) => (f.type === "location" ? ["latitude", "longitude"] : [f.name]).map((name) =>
      [name, initial[name] ?? (f.type === "select" ? f.options[0]?.value ?? "" : EMPTY[f.type] ?? "")])),
  );
  const [values, setValues] = useState(blank);
  const [showPasswords, setShowPasswords] = useState({});
  const { run, pending } = useAction();
  const set = (name, value) => setValues((current) => ({ ...current, [name]: value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await run(url, { method, body: values, success, redirect });
    if (result && resetOnSuccess) setValues(blank());
  }

  function control(field) {
    const { name, type = "text", label, options, max, hint, ...attrs } = field;
    if (type === "image" || type === "images")
      return <ImageInput label={label} value={values[name]} multiple={type === "images"} max={max} onChange={(v) => set(name, v)} />;
    if (type === "location")
      return <LocationPicker latitude={values.latitude} longitude={values.longitude} onChange={(lat, lng) => setValues((v) => ({ ...v, latitude: lat, longitude: lng }))} />;
    if (type === "checkbox")
      return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={values[name]} onChange={(e) => set(name, e.target.checked)} /> {label}</label>;
    if (type === "multicheck")
      return (
        <fieldset>
          <legend className="label">{label}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {options.map((o) => (
              <label key={o.value} className="cursor-pointer rounded-full border border-stone-300 px-3 py-1 text-sm has-checked:border-brand has-checked:bg-brand-soft">
                <input type="checkbox" className="sr-only" checked={values[name].includes(o.value)}
                  onChange={(e) => set(name, e.target.checked ? [...values[name], o.value] : values[name].filter((v) => v !== o.value))} />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      );
    const shared = { ...attrs, className: "field", value: values[name], onChange: (e) => set(name, e.target.value) };
    if (type === "password") {
      const visible = Boolean(showPasswords[name]);
      return (
        <label className="label">
          {label}
          <span className="relative block">
            <input {...shared} type={visible ? "text" : "password"} className="field pr-10" />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setShowPasswords((p) => ({ ...p, [name]: !p[name] }))}
              className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-stone-500 transition hover:text-orange-600"
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
          {hint && <span className="mt-1 block text-xs font-normal text-stone-500">{hint}</span>}
        </label>
      );
    }
    return (
      <label className="label">
        {label}
        {type === "select" ? <select {...shared}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
          : type === "textarea" ? <textarea rows={4} {...shared} />
          : <input type={type} {...shared} />}
        {hint && <span className="mt-1 block text-xs font-normal text-stone-500">{hint}</span>}
      </label>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
      {fields.map((field) => <div key={field.name}>{control(field)}</div>)}
      <button className="btn-primary" disabled={pending}>{pending ? "Please wait…" : submitLabel}</button>
    </form>
  );
}
