// app/app/clients/new/page.tsx
import { ClientForm } from "@/components/clients/ClientForm";

export default function NewClientPage() {
  return (
    <div className="grid gap-4">
      <h1 className="text-xl font-semibold">New Client</h1>
      <ClientForm />
    </div>
  );
}
