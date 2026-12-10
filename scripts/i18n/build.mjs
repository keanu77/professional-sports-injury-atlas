import {
  existsSync,
  globSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { renderAtlasPage } from "./render.mjs";

function dictionaryFromDisk(mode) {
  const dictionary = Object.create(null);
  if (mode === "extract") return dictionary;
  for (const name of ["en", "en-overrides"]) {
    const path = join("src", "data", "i18n", name + ".json");
    if (!existsSync(path) && mode === "missing") continue;
    Object.assign(dictionary, JSON.parse(readFileSync(path, "utf8")));
  }
  return dictionary;
}

export function buildEnglishAtlas(directory, origin, mode = "build") {
  const files = globSync("**/*.html", { cwd: directory })
    .filter((name) => !/^(?:en|review|review-candidates)\//.test(name))
    .sort();
  if (!files.includes("index.html"))
    throw new Error("No atlas index in " + directory);
  const pages = files.map((name) =>
    ("/" + name).replace(/\/index\.html$/, "/"),
  );
  const routes = new Set(pages);
  const dictionary = dictionaryFromDisk(mode);
  const missing = new Set();
  const pending = [];
  for (const [index, file] of files.entries()) {
    const source = readFileSync(join(directory, file), "utf8");
    const pair = renderAtlasPage(source, {
      page: pages[index],
      origin,
      routes,
      dictionary,
      missing,
      output: mode === "build",
    });
    if (pair) pending.push({ file, pair });
  }
  const keys = [...missing].sort();
  if (mode !== "build") return keys;
  if (keys.length)
    throw new Error(
      `${keys.length} untranslated English atlas phrases. Run node scripts/i18n/build.mjs missing "${directory}" for the full JSON list. First: ${JSON.stringify(keys.slice(0, 3))}`,
    );
  for (const { file, pair } of pending) {
    const enFile = join(directory, "en", file);
    mkdirSync(dirname(enFile), { recursive: true });
    writeFileSync(enFile, pair.en);
    writeFileSync(join(directory, file), pair.zh);
  }
  return pages
    .filter((page) => page !== "/404.html")
    .flatMap((page) => [page, "/en" + page]);
}

if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const [mode, directory] = process.argv.slice(2);
  if (!["missing", "extract"].includes(mode) || !directory)
    throw new Error(
      "Usage: node scripts/i18n/build.mjs {missing|extract} BUILT_DIRECTORY",
    );
  const { origin } = JSON.parse(
    readFileSync("src/data/public-domain.v1.json", "utf8"),
  );
  console.log(
    JSON.stringify(buildEnglishAtlas(directory, origin, mode), null, 2),
  );
}
