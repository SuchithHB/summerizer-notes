import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, getSupabaseClient } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const isTextFile =
      file.type === "text/plain" ||
      file.name.endsWith(".txt") ||
      file.name.endsWith(".md");
    const isPdf = file.type === "application/pdf";

    const allowedTypes = ["text/plain", "application/pdf", "text/markdown"];
    if (!allowedTypes.includes(file.type) && !isTextFile && !isPdf) {
      return NextResponse.json(
        { error: "Only .txt, .md, and .pdf files are supported." },
        { status: 400 }
      );
    }

    // Read the file text first (always, for text files)
    let text = "";
    if (isTextFile) {
      text = await file.text();
    } else if (isPdf) {
      text = "[PDF file uploaded. Please paste the text content manually for AI features.]";
    }

    // Try Supabase upload — non-fatal for text files
    let publicUrl: string | null = null;
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseClient();
        const timestamp = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const filePath = `uploads/${timestamp}_${safeName}`;

        const arrayBuffer = await file.arrayBuffer();
        const buffer = new Uint8Array(arrayBuffer);

        const { error: uploadError } = await supabase.storage
          .from("notes")
          .upload(filePath, buffer, {
            contentType: file.type || "text/plain",
            upsert: false,
          });

        if (!uploadError) {
          const { data: urlData } = supabase.storage.from("notes").getPublicUrl(filePath);
          publicUrl = urlData.publicUrl;
        } else {
          console.warn("Supabase upload warning:", uploadError.message);
        }
      } catch (sbErr) {
        console.warn("Supabase upload skipped:", sbErr);
      }
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: file.name,
      text,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

