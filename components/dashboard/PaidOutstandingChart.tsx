"use client";

import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { fmtAmount } from "@/lib/money";

export type SeriesPoint = { name: string; paid: number; outstanding: number };

export function PaidOutstandingChart({
  data,
  currency,
}: {
  data: SeriesPoint[];
  currency: string;
}) {
  return (
    <div className="border rounded-lg p-4">
      <div className="mb-3">
        <h2 className="text-sm font-medium">Paid vs outstanding</h2>
        <p className="text-xs text-muted-foreground">Last 6 months</p>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              formatter={(v: any) => fmtAmount(Number(v), currency)}
              labelClassName="text-xs text-muted-foreground"
              contentStyle={{ borderRadius: 12 }}
            />
            <Line type="monotone" dataKey="paid" stroke="#6366F1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="outstanding" stroke="#A78BFA" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
