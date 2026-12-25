import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { getSession } from "@/features/auth/lib/guard";

// Vercel refuses request bodies over 4.5MB, so stay under it with a clear message.
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const MIN_TEXT_CHARS = 30;

async function extract(file: File): Promise<string | null> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    const { extractText } = await import("unpdf");
    const { text } = await extractText(new Uint8Array(await file.arrayBuffer()), { mergePages: true });
    return text;
  }
  if (name.endsWith(".docx")) {
    const { default: mammoth } = await import("mammoth");
    return (await mammoth.extractRawText({ buffer: Buffer.from(await file.arrayBuffer()) })).value;
  }
  if (name.endsWith(".txt")) return file.text();
  return null;
}

/**
 * Reads the text out of a resume file for the iPhone app. The website does this
 * in the browser instead. The file is only held in memory and never stored.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a file first." }, { status: 400 });
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "That file is too large. Please use one under 4MB." }, { status: 413 });
  }

  try {
    const text = await extract(file);
    if (text === null) {
      return NextResponse.json({ error: "Please choose a PDF, Word (.docx) or text file." }, { status: 415 });
    }
    if (text.trim().length < MIN_TEXT_CHARS) {
      return NextResponse.json(
        { error: "Couldn't find enough text in that file. If it's a scan, try another copy of your resume." },
        { status: 422 }
      );
    }
    return NextResponse.json({ text: text.trim() });
  } catch (error) {
    logger.error("extract-text", "Extraction failed", { error: String(error) });
    return NextResponse.json({ error: "Couldn't read that file. Try another copy of your resume." }, { status: 422 });
  }
}
