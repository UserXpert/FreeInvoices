import Link from "next/link";

export default function Landing() {
  return (
    <main className="min-h-screen grid place-items-center p-8">
      <div className="max-w-2xl text-center space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Create invoices quickly, export high quality PDFs</h1>
        <p className="text-muted-foreground">Clean UI for freelancers. Free tier includes a small in app footer ad. Pro removes ads and unlocks more templates.</p>
        <Link href="/app/dashboard" className="inline-block rounded bg-primary text-primary-foreground px-4 py-2">Open App</Link>
      </div>
    </main>
  );
}
