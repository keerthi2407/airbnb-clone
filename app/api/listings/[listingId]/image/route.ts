import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: { listingId: string } }
) {
  const { listingId } = params;
  if (!listingId || listingId.startsWith("demo-")) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("listings")
      .select("imageSrc")
      .eq("id", listingId)
      .maybeSingle();

    if (error || !data?.imageSrc) {
      return new NextResponse("Not found", { status: 404 });
    }

    const src: string = data.imageSrc;
    if (src.startsWith("data:")) {
      const match = src.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        return new NextResponse("Invalid image", { status: 400 });
      }
      const contentType = match[1];
      const buffer = Buffer.from(match[2], "base64");
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        },
      });
    }

    return NextResponse.redirect(src, 302);
  } catch {
    return new NextResponse("Error loading image", { status: 500 });
  }
}
