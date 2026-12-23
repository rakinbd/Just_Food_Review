"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function BarPanel({ title, data, x, y, domain }) {
  return (
    <Panel title={title} empty={!data.some((d) => d[y])}>
      <BarChart data={data}>
        <CartesianGrid vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey={x} fontSize={12} />
        <YAxis allowDecimals={false} domain={domain} fontSize={12} width={30} />
        <Tooltip />
        <Bar dataKey={y} fill="#c2410c" radius={4} />
      </BarChart>
    </Panel>
  );
}

export function TrendPanel({ title, data, x, y }) {
  return (
    <Panel title={title} empty={!data.some((d) => d[y])}>
      <LineChart data={data}>
        <CartesianGrid vertical={false} stroke="#e7e5e4" />
        <XAxis dataKey={x} fontSize={12} />
        <YAxis domain={[0, 5]} fontSize={12} width={30} />
        <Tooltip />
        <Line dataKey={y} stroke="#c2410c" strokeWidth={2} connectNulls />
      </LineChart>
    </Panel>
  );
}

function Panel({ title, empty, children }) {
  return (
    <section className="card p-4">
      <h2 className="mb-3 text-base">{title}</h2>
      {empty ? <p className="grid h-56 place-items-center text-sm text-stone-500">No data yet</p>
        : <ResponsiveContainer width="100%" height={224}>{children}</ResponsiveContainer>}
    </section>
  );
}
