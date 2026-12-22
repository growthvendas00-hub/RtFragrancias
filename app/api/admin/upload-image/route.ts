import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { hasSupabaseEnv } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const accepted = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  await requireAdmin();
  if (!hasSupabaseEnv) {
    return NextResponse.json({ error: "Uploads não persistem no modo demonstração." }, { status: 409 });
  }

  const body = await request.formData();
  const file = body.get("file");
  const productId = String(body.get("productId") ?? "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Envie uma imagem." }, { status: 400 });
  }
  if (!accepted.has(file.type) || file.size > 12 * 1024 * 1024) {
    return NextResponse.json({ error: "Use JPEG, PNG ou WebP de até 12 MB." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = productId && productId !== "new"
    ? `products/${productId}/${Date.now()}-${crypto.randomUUID()}.${ext}`
    : `products/temp/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  const upload = await supabase.storage.from("product-images").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (upload.error) {
    return NextResponse.json({ error: `Falha no upload: ${upload.error.message}` }, { status: 500 });
  }

  const publicUrl = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;

  if (productId && productId !== "new") {
    await supabase.from("products").update({
      main_image_url: publicUrl,
      processed_image_url: publicUrl,
    }).eq("id", productId);
  }

  return NextResponse.json({ url: publicUrl });
}
