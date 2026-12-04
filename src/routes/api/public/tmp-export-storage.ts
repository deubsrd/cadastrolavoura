import { timingSafeEqual } from "crypto";
import { createFileRoute } from "@tanstack/react-router";

const BUCKETS = [
  "socio-documentos",
  "unidade-documentos",
  "obra-fotos",
  "marketing-posts",
  "social-midia",
] as const;

const SIX_HOURS_IN_SECONDS = 6 * 60 * 60;
const PAGE_SIZE = 1000;
const SIGNING_BATCH_SIZE = 100;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "x-export-token",
  "Cache-Control": "no-store",
};

type StoredFile = {
  path: string;
  size: number;
  mimetype: string;
};

function hasValidToken(request: Request) {
  const provided = request.headers.get("x-export-token");
  const expected = process.env["TMP_STORAGE_EXPORT_TOKEN"];

  if (!provided || !expected) return false;

  const providedBytes = Buffer.from(provided);
  const expectedBytes = Buffer.from(expected);

  return (
    providedBytes.length === expectedBytes.length &&
    timingSafeEqual(providedBytes, expectedBytes)
  );
}

function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, { status, headers: CORS_HEADERS });
}

async function exportStorage(request: Request) {
  if (!hasValidToken(request)) {
    return jsonResponse({ error: "Não autorizado." }, 401);
  }

  try {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    async function listPrefix(bucket: string, prefix: string): Promise<StoredFile[]> {
      const files: StoredFile[] = [];
      let offset = 0;

      while (true) {
        const { data, error } = await supabaseAdmin.storage
          .from(bucket)
          .list(prefix, {
            limit: PAGE_SIZE,
            offset,
            sortBy: { column: "name", order: "asc" },
          });

        if (error) throw error;

        for (const item of data) {
          const path = `${prefix}${item.name}`;

          if (item.id === null) {
            files.push(...(await listPrefix(bucket, `${path}/`)));
            continue;
          }

          const metadata = item.metadata as {
            size?: number;
            mimetype?: string;
          } | null;

          files.push({
            path,
            size: metadata?.size ?? 0,
            mimetype: metadata?.mimetype ?? "application/octet-stream",
          });
        }

        if (data.length < PAGE_SIZE) break;
        offset += PAGE_SIZE;
      }

      return files;
    }

    const result: Array<{
      bucket: string;
      path: string;
      size: number;
      mimetype: string;
      url: string;
    }> = [];

    for (const bucket of BUCKETS) {
      const files = await listPrefix(bucket, "");

      for (let index = 0; index < files.length; index += SIGNING_BATCH_SIZE) {
        const batch = files.slice(index, index + SIGNING_BATCH_SIZE);
        const { data, error } = await supabaseAdmin.storage
          .from(bucket)
          .createSignedUrls(
            batch.map((file) => file.path),
            SIX_HOURS_IN_SECONDS,
          );

        if (error) throw error;

        const signedByPath = new Map(data.map((item) => [item.path, item]));

        for (const file of batch) {
          const signed = signedByPath.get(file.path);
          if (!signed?.signedUrl || signed.error) {
            throw new Error(`Não foi possível assinar ${bucket}/${file.path}.`);
          }

          result.push({
            bucket,
            path: file.path,
            size: file.size,
            mimetype: file.mimetype,
            url: signed.signedUrl,
          });
        }
      }
    }

    return jsonResponse(result);
  } catch {
    return jsonResponse({ error: "Falha ao exportar o armazenamento." }, 500);
  }
}

export const Route = createFileRoute("/api/public/tmp-export-storage")({
  server: {
    handlers: {
      GET: async ({ request }) => exportStorage(request),
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),
    },
  },
});
