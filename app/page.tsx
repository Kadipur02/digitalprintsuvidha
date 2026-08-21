"use client";

import { FormEvent, useState } from "react";

type PrintJob = {
  id: string;
  documentName: string;
  copies: number;
  status: "queued";
  createdAt: string;
};

export default function Home() {
  const [documentName, setDocumentName] = useState("Aadhaar Card");
  const [copies, setCopies] = useState(2);
  const [latestJob, setLatestJob] = useState<PrintJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/print-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentName, copies }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to create print job");
      }

      setLatestJob(payload);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to create print job",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col items-center bg-zinc-50 px-6 py-16 text-zinc-900">
      <main className="w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white p-10 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-emerald-700">
          Digital Print Suvidha
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          Queue a print job
        </h1>
        <p className="mt-3 text-lg text-zinc-600">
          Submit a document for printing at your local Digital Suvidha center.
        </p>

        <form className="mt-10 space-y-6" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-zinc-700">Document</span>
            <input
              className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none ring-emerald-600 focus:ring-2"
              value={documentName}
              onChange={(event) => setDocumentName(event.target.value)}
              placeholder="Passport photo sheet"
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-zinc-700">Copies</span>
            <input
              className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none ring-emerald-600 focus:ring-2"
              type="number"
              min={1}
              max={100}
              value={copies}
              onChange={(event) => setCopies(Number(event.target.value))}
              required
            />
          </label>

          <button
            className="w-full rounded-full bg-emerald-700 px-5 py-3 text-base font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Create print job"}
          </button>
        </form>

        {error ? (
          <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        {latestJob ? (
          <section className="mt-8 rounded-2xl bg-emerald-50 px-5 py-4 text-sm text-emerald-950">
            <p className="font-medium">Print job queued successfully</p>
            <dl className="mt-3 space-y-1">
              <div className="flex justify-between gap-4">
                <dt className="text-emerald-800">Job ID</dt>
                <dd className="font-mono text-xs">{latestJob.id}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-emerald-800">Document</dt>
                <dd>{latestJob.documentName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-emerald-800">Copies</dt>
                <dd>{latestJob.copies}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-emerald-800">Status</dt>
                <dd className="capitalize">{latestJob.status}</dd>
              </div>
            </dl>
          </section>
        ) : null}
      </main>
    </div>
  );
}
