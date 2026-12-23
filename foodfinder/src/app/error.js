"use client";

export default function Error({ reset }) {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-2xl">Something went wrong</h1>
      <p className="mt-2 text-stone-500">Please try again.</p>
      <button className="btn-primary mt-4" onClick={reset}>Retry</button>
    </div>
  );
}
