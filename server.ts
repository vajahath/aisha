import { serve } from "bun";
import { join } from "path";

const isDist = process.argv.includes("--dist");
const root = isDist ? "dist" : ".";
const port = 3000;

const server = serve({
  port,
  async fetch(req) {
    const url = new URL(req.url);
    let path = url.pathname;
    
    // Default to index.html for root or directories
    if (path === "/") path = "/index.html";
    if (path.endsWith("/")) path += "index.html";
    
    const filePath = join(root, path);
    const file = Bun.file(filePath);

    if (await file.exists()) {
      // Transpile TS on the fly in dev mode if requested by browser
      if (!isDist && path.endsWith(".ts")) {
        const text = await file.text();
        const transpiler = new Bun.Transpiler({ loader: "ts" });
        const js = transpiler.transformSync(text);
        return new Response(js, {
          headers: { "Content-Type": "application/javascript" },
        });
      }
      return new Response(file);
    }

    // Support clean URLs (e.g. /thanks -> /thanks.html)
    if (!path.includes(".")) {
      const htmlFile = Bun.file(join(root, path + ".html"));
      if (await htmlFile.exists()) {
        return new Response(htmlFile);
      }
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`\n🚀 ${isDist ? "Dist Preview" : "Dev Preview"} running at:`);
console.log(`   http://localhost:${port}\n`);
console.log(`   Serving from: ${root}`);
