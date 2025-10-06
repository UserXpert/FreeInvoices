"use client";

export function SmallNumber({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | string;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <div className="text-[11px] text-muted-foreground mb-1">{label}</div>
      <input
        type="number"
        className="w-full border rounded-lg px-2 py-1.5 text-sm"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
