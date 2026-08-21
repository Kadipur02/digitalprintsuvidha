import { NextResponse } from "next/server";

type PrintJob = {
  id: string;
  documentName: string;
  copies: number;
  status: "queued";
  createdAt: string;
};

const printJobs = new Map<string, PrintJob>();

export async function GET() {
  return NextResponse.json({
    jobs: Array.from(printJobs.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    ),
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    documentName?: string;
    copies?: number;
  };

  const documentName = body.documentName?.trim();
  const copies = Number(body.copies);

  if (!documentName) {
    return NextResponse.json(
      { error: "documentName is required" },
      { status: 400 },
    );
  }

  if (!Number.isInteger(copies) || copies < 1 || copies > 100) {
    return NextResponse.json(
      { error: "copies must be an integer between 1 and 100" },
      { status: 400 },
    );
  }

  const job: PrintJob = {
    id: crypto.randomUUID(),
    documentName,
    copies,
    status: "queued",
    createdAt: new Date().toISOString(),
  };

  printJobs.set(job.id, job);

  return NextResponse.json(job, { status: 201 });
}
