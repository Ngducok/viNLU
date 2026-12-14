import { resolve, sep } from "node:path";

const root = resolve("out");

function pick(pathname: string) {
  const path = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
  const file = resolve(root, `.${decodeURIComponent(path)}`);
  return file.startsWith(root + sep) ? Bun.file(file) : null;
}

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4173),
  async fetch(req) {
    const file = pick(new URL(req.url).pathname);
    return file && (await file.exists()) ? new Response(file) : new Response("Not found", { status: 404 });
  },
});

console.log(`preview ${server.url}`);
