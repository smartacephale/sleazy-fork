import { readdirSync } from "node:fs";
import { basename, extname, resolve } from "node:path";
import { build } from "vite";
import monkey, { type MonkeyUserScript } from "vite-plugin-monkey";
import pkg from "../package.json" with { type: "json" };
import defaultMeta from "../src/userscripts/meta.json" with { type: "json" };
import { setIcon } from "./utils/attach-scripts-icons.ts";
import { injectCodeIntoUserscript } from "./utils/code-injection.ts";
import { getScriptMetaData } from "./utils/get-script-metadata.ts";
import { incrementUserscriptsVersions } from "./utils/increment-scripts-versions.ts";

const { version } = pkg;

if (Bun.argv.slice(2).includes("--inc")) {
  incrementUserscriptsVersions();
}

const runBuild = async () => {
  const dir = resolve(import.meta.dir, "../src/userscripts/scripts");
  const entries = readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".ts")) continue;

    const filePath = resolve(dir, entry.name);
    const fileName = basename(entry.name, extname(entry.name));

    try {
      const meta = await getScriptMetaData(filePath);
      const userscript: MonkeyUserScript = {
        ...(defaultMeta as MonkeyUserScript),
        ...meta,
      };

      setIcon(userscript);
      userscript.require = [
        `https://cdn.jsdelivr.net/npm/pervert-monkey@${version}/dist/core/pervertmonkey.core.umd.js`,
      ];

      await build({
        configFile: false,
        build: {
          target: "esnext",
          minify: false,
          emptyOutDir: false,
          outDir: "dist/userscripts",
          rollupOptions: {
            output: {
              format: "esm",
            },
          },
          rolldownOptions: {
            output: {
              comments: false,
            },
          },
        },
        plugins: [
          monkey({
            entry: filePath,
            userscript,
            build: {
              fileName: `${fileName}.user.js`,
              externalGlobals: {
                "../../utils": ["", ""],
                "../../core": ["", ""],
              },
            },
          }),
        ],
      });

      const outputPath = `dist/userscripts/${fileName}.user.js`;
      const coreInjection = `\n\nvar ___core = window.pervertmonkey.core || pervertmonkey.core;\nvar ___utils = ___core;\n`;

      injectCodeIntoUserscript(outputPath, coreInjection);
    } catch (err) {
      console.error(`❌ Failed to build ${entry.name}:`, err);
    }
  }
};

runBuild();
