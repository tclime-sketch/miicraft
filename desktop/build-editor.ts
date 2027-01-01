import * as sass from "sass";

// Keep the editor's relative module and asset URLs identical to the web build.
for (const [entry, outdir] of [
  ["src/main.ts", "public/dist"],
  ["src/desktop-export.ts", "public/dist"],
  ["src/api.ts", "public/dist"],
  ["src/l10n/lang/en_US.ts", "public/dist/lang"],
]) {
  const result = await Bun.build({
    entrypoints: [entry],
    outdir,
    minify: true,
    sourcemap: entry.includes("/lang/") ? "none" : "linked",
  });
  if (!result.success) throw new AggregateError(result.logs, `Could not build ${entry}`);
}
await Bun.write("public/dist/main.css", sass.compile("src/scss/main.scss").css);
