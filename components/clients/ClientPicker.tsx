function ClientPicker({
  clients,
  value,
  onChange,
  onAddClient,
}: {
  clients: { id: string; name: string; email?: string | null }[];
  value: string | "";
  onChange: (id: string | "") => void;
  onAddClient?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const selected = value ? clients.find(c => c.id === value) : undefined;
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return clients;
    return clients.filter(c =>
      c.name.toLowerCase().includes(n) ||
      (c.email?.toLowerCase().includes(n) ?? false)
    );
  }, [clients, q]);

  return (
    <>
      {/* Trigger field */}
      <button
        type="button"
        className="w-full text-left border rounded-lg px-3 py-2 text-sm bg-white flex items-center justify-between"
        onClick={() => setOpen(true)}
        aria-label="Select client"
        title="Select client"
      >
        <span className={`truncate ${selected ? "text-gray-900" : "text-gray-500"}`}>
          {selected ? selected.name : "[ Select Client ]"}
        </span>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      </button>

      {/* Sheet */}
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Select client">
        {/* Search */}
        <div className="mb-3">
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-2 text-sm"
            placeholder="Search clients"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
          />
        </div>

        {/* List */}
        <div className="max-h-[50vh] overflow-auto -mx-2 px-2">
          {filtered.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No clients found
            </div>
          ) : (
            <ul className="divide-y">
              {filtered.map((c) => {
                const isSel = c.id === value;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => { onChange(c.id); setOpen(false); }}
                      className={`w-full text-left py-2.5 px-2 rounded hover:bg-muted/50 flex items-center justify-between ${isSel ? "bg-muted/40" : ""}`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{c.name}</div>
                        {c.email ? <div className="text-[11px] text-muted-foreground truncate">{c.email}</div> : null}
                      </div>
                      {isSel ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
                        </svg>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer actions */}
        <div className="mt-4 flex gap-2 justify-between">
          <button
            type="button"
            className="px-3 py-2 text-sm border rounded-lg"
            onClick={() => { onChange(""); setOpen(false); }}
            title="Clear selection"
          >
            Clear
          </button>
          <div className="ml-auto flex gap-2">
            {onAddClient ? (
              <button
                type="button"
                className="px-3 py-2 text-sm border rounded-lg"
                onClick={() => { setOpen(false); onAddClient(); }}
                title="Add client"
              >
                + Add Client
              </button>
            ) : null}
            <button
              type="button"
              className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg"
              onClick={() => setOpen(false)}
              title="Done"
            >
              Done
            </button>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
