import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const errors = [];
const fail = (message) => errors.push(message);

const site = JSON.parse(readFileSync(join(root, "content/generated/site.json"), "utf8"));
const home = JSON.parse(readFileSync(join(root, "content/generated/home.json"), "utf8"));
const pages = JSON.parse(readFileSync(join(root, "content/generated/pages.json"), "utf8"));

const expectedTitles = {
  "ai-service-unavailable": "Scam With Your Friends AI Service Unavailable Fix",
  "xbox": "Scam With Your Friends Xbox | Is It the Same Game?",
  "mobile": "Scam With Your Friends Mobile | iOS & Android Status",

  home: "Scam With Your Friends Wiki & Guide | Release Date",
  "release-date": "Scam With Your Friends Release Date & Early Access",
  "playtest-key": "Scam With Your Friends Playtest Key & Access Guide",
  "how-to-play": "How to Play Scam With Your Friends | Beginner Guide",
  discord: "Scam With Your Friends Discord | Official Server Link",
  price: "Scam With Your Friends Price | Cost & $8 Explained",
  platforms: "Scam With Your Friends Platforms | Xbox, PS5 & Mobile",
  demo: "Scam With Your Friends Demo | How to Play Before Release",
  download: "Scam With Your Friends Download & Crack Status",
  "log-file-location": "Scam With Your Friends Log File Location | Player.log",
  roblox: "Scam With Your Friends Roblox | Is There an Official Game?",
  steam: "Scam With Your Friends Steam | Official Page & Status",
  multiplayer: "Scam With Your Friends Multiplayer | Co-op & Solo Guide",
  "is-it-safe": "Is Scam With Your Friends Safe? Privacy & Virus Check",
  "ai-callers": "Scam With Your Friends AI Callers | API Key & Fixes",
};

const expectedDescriptions = {
  "ai-service-unavailable": "Fix Scam With Your Friends AI service unavailable errors with current Official Backend checks, Steam troubleshooting, logs, and safe recovery steps.",
  "xbox": "Is Scam With Your Friends on Xbox? Learn whether the Xbox Store listing is the same Jatater game, plus Game Pass and Xbox release status.",
  "mobile": "Check Scam With Your Friends mobile status for iPhone and Android, official platform options, Roblox availability, and APK download warnings.",

  home: "Scam With Your Friends guide covering the release date, playtest access, how to play, price, official Discord, and supported platforms on Steam.",
  "release-date": "Check the planned Scam With Your Friends release date, Early Access status, full-release target, Steam availability, and what may change before launch.",
  "playtest-key": "See the latest Scam With Your Friends playtest status, how access and friend invites work, whether keys or a demo are available, and where to get updates.",
  "how-to-play": "Learn how to play Scam With Your Friends: take AI-driven calls, build trust, use desktop tools, hit the team quota, and survive the boss review.",
  discord: "Find the official Scam With Your Friends Discord, what the Jatater Worldwide server is used for, and how to avoid fake or unofficial invite links.",
  price: "See the current Scam With Your Friends price status, why the $8 playtest AI option is not the game price, and what Steam has confirmed so far.",
  platforms: "See where Scam With Your Friends is available, including Windows Steam support and the current status of Xbox, PlayStation, Mac, Linux, mobile and Roblox.",
  demo: "Is there a Scam With Your Friends demo? Check the current demo and playtest status, how early access works, and the official ways to play before release.",
  download: "Find the official Scam With Your Friends download. Understand Online-Fix, SteamRIP, SteamUnlocked, crack and repack claims before installing files.",
  "log-file-location": "Find the Scam With Your Friends log file location on Windows, open Player.log quickly, and use it for troubleshooting common game or AI issues.",
  roblox: "Is there an official Scam With Your Friends Roblox version? See the current status, how it differs from the Steam game, and how to avoid fake Roblox copies.",
  steam: "Open the official Scam With Your Friends Steam page and check the current playtest, Early Access, platform, download and system requirement status.",
  multiplayer: "See how Scam With Your Friends multiplayer works, including online co-op, solo play, public lobbies, playing with friends, and the current player limit status.",
  "is-it-safe": "Is Scam With Your Friends safe to play? Check the official Steam build, microphone and AI privacy, recording behavior, and safer download practices.",
  "ai-callers": "Learn how Scam With Your Friends AI callers work, when an API key is needed, how OpenRouter fits in, and how to troubleshoot AI connection errors.",
};

const newPageSlugs = ["demo", "download", "log-file-location", "roblox", "steam", "multiplayer", "is-it-safe", "ai-callers", "ai-service-unavailable", "xbox", "mobile"];
const requiredSlugs = ["release-date", "playtest-key", "how-to-play", "discord", "price", "platforms", ...newPageSlugs];
const forbiddenSlugs = ["wiki", "codes", "code", "key", "playtest", "free-download", "early-access", "release", "access-release", "online-fix", "steamrip", "steamunlocked", "crack", "repack", "solo", "max-players", "crossplay"];
const internalFields = ["sourceNotes", "searchIntent", "factsStatus", "densityTargets", "primaryKeyword", "secondaryKeywords", "priority", "wordCountTarget"];

if (site.readyForLaunch !== true) fail("readyForLaunch must be true");
if (site.hosting?.siteUrl !== "https://scam-with-your-friends.github.io") fail(`siteUrl is ${site.hosting?.siteUrl}`);
if (site.hosting?.basePath !== "") fail(`basePath must be empty, found ${JSON.stringify(site.hosting?.basePath)}`);
if (site.hosting?.customDomain) fail("customDomain must be null");
if (site.repositoryUrl) fail("repositoryUrl must be null");
if (site.siteName !== "Scam With Your Friends Wiki & Guide") fail("siteName mismatch");
if (site.description !== "Independent Scam With Your Friends guide covering the release date, playtest access, how to play, price, official Discord and supported platforms.") {
  fail("site description mismatch");
}
if (site.seo?.titleTemplate && site.seo.titleTemplate !== "%s") fail("titleTemplate must not append a brand suffix");
if (site.game?.officialUrl !== "https://store.steampowered.com/app/4954910/Scam_With_Your_Friends/") fail("official Steam URL mismatch");
for (const domain of ["store.steampowered.com", "jataterworldwide.com", "discord.gg"]) {
  if (!site.allowedExternalDomains?.includes(domain)) fail(`missing allowed domain ${domain}`);
}

const slugs = pages.map((page) => page.slug);
// Inner pages added later sit after the core pages; they must not reuse a forbidden slug and keep the length / uniqueness checks.
const laterSlugs = slugs.filter((slug) => !requiredSlugs.includes(slug));
for (const slug of requiredSlugs) {
  if (!slugs.includes(slug)) fail(`missing core slug ${slug}`);
}
for (const slug of forbiddenSlugs) {
  if (slugs.includes(slug)) fail(`forbidden slug present: ${slug}`);
}
if (new Set(slugs).size !== slugs.length) fail("duplicate slugs");
if (slugs.slice(0, requiredSlugs.length).join(",") !== requiredSlugs.join(",")) fail(`core page order must stay ${requiredSlugs.join(", ")}`);

const titles = new Set();
const descriptions = new Set();

function checkMeta(id, page) {
  const later = laterSlugs.includes(id);
  if (!later && page.title !== expectedTitles[id]) fail(`${id} title mismatch: ${page.title}`);
  if (!page.title || page.title.length > 60) fail(`${id} title length ${page.title?.length ?? 0}`);
  if (titles.has(page.title)) fail(`duplicate title ${page.title}`);
  titles.add(page.title);
  if (!later && page.description !== expectedDescriptions[id]) fail(`${id} description mismatch`);
  if (!page.description || page.description.length > 160) fail(`${id} description length ${page.description?.length ?? 0}`);
  if (descriptions.has(page.description)) fail(`duplicate description for ${id}`);
  descriptions.add(page.description);
  if (!page.hero?.heading) fail(`${id} missing H1`);
  if (!Array.isArray(page.sections) || page.sections.length < 1) fail(`${id} needs sections`);
  if (!newPageSlugs.includes(id)) {
    for (const field of internalFields) {
      if (page[field] != null) fail(`${id} still has internal field ${field}`);
    }
  }
}

checkMeta("home", home);
if (!Array.isArray(home.faq) || home.faq.length < 8) fail("home FAQ is incomplete");
for (const page of pages) {
  if (page.enabled === false) fail(`${page.slug} is disabled`);
  if (page.navVisible === false) fail(`${page.slug} is hidden from navigation`);
  checkMeta(page.slug, page);
  if (!Array.isArray(page.faq) || page.faq.length < 1) fail(`${page.slug} missing FAQ`);
  if (["is-it-safe", "ai-callers", "ai-service-unavailable", "xbox", "mobile"].includes(page.slug) && (page.faq?.length < 5 || page.faq?.length > 8)) {
    fail(`${page.slug} needs 5–8 visible FAQ items`);
  }
  for (const related of page.relatedSlugs ?? []) {
    if (!slugs.includes(related)) fail(`${page.slug} related slug missing: ${related}`);
  }
}

const phrase = (...parts) => parts.join("");
const banned = [
  phrase("Yo", "rich"),
  phrase("Fact", " Pack"),
  phrase("Evidence", " ID"),
  phrase("Generated", " by"),
  phrase("Rift", "fall Survival"),
  phrase("BLOCK", "QUEST"),
  phrase("example", ".github.io"),
  phrase("star", "ter site"),
  phrase("Star", "ter homepage"),
  phrase("guide cover", " placeholder"),
  phrase("Open star", "ter page"),
  phrase("local", "host"),
  phrase("127", ".0.0.1"),
  phrase("PLAYFUL GAME", " GUIDE"),
  phrase("Working", " Codes"),
  phrase("Latest", " Codes"),
  phrase("Novem", "ber 5, ", "2026"),
  phrase("Novem", "ber 5"),
  phrase("Nov", " 5, ", "2026"),
  phrase("Novem", "ber launch"),
];

const editorialVoice = [
  phrase("this guide will not ", "invent"),
  phrase("this page will not ", "invent"),
  phrase("this page will not ", "fill"),
  phrase("do not trust a ", "guide"),
  phrase("a guide that ", "says"),
  phrase("ahead of the source ", "material"),
];
const productionCopy = JSON.stringify([home, ...pages]).toLowerCase();
for (const item of editorialVoice) {
  if (productionCopy.includes(item)) fail(`production copy still uses internal editorial wording: ${item}`);
}

const workspaceDirs = [".idea", ".vscode", ".cursor", ".claude", ".codex"];
for (const dir of workspaceDirs) {
  if (existsSync(join(root, dir)) && execFileSync("git", ["ls-files", "--", dir], { cwd: root, encoding: "utf8" }).trim()) {
    fail(`local workspace directory must not be committed: ${dir}`);
  }
}

const scanRoots = ["app", "components", "config", "content", "lib", "public", "scripts", ".github"];
const scanFiles = ["README.md", "package.json", ".env.example"];
const skipLeakFiles = new Set([join(root, "scripts/validate.mjs"), join(root, "scripts/audit-seo.mjs")]);

function walk(directory, files = []) {
  for (const entry of readdirSync(directory)) {
    if (entry === "node_modules" || entry === "out" || entry === ".next" || entry === "release" || entry === "fonts") continue;
    if (workspaceDirs.includes(entry)) continue;
    const absolute = join(directory, entry);
    const info = statSync(absolute);
    if (info.isDirectory()) walk(absolute, files);
    else if (/\.(ts|tsx|js|mjs|json|md|yml|yaml|svg|css|txt|xml|example)$/i.test(entry)) files.push(absolute);
  }
  return files;
}

const files = [
  ...scanRoots.flatMap((directory) => walk(join(root, directory))),
  ...scanFiles.map((file) => join(root, file)),
];

const localLeakNeedles = [
  phrase("/Use", "rs/"),
  phrase("C:\\", "Users\\"),
  phrase("local", "host"),
  phrase("127", ".0.0.1"),
  phrase("自", "动化"),
];
const personalHomePath = /\/home\/(?!user\/|username\/|runner\/|ubuntu\/|node\/)[A-Za-z][A-Za-z0-9._-]{2,}\//;

for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const phrase of banned) {
    if (text.includes(phrase)) fail(`${relative(root, file)} contains ${phrase}`);
  }
  if (!skipLeakFiles.has(file)) {
    for (const needle of localLeakNeedles) {
      if (text.includes(needle)) fail(`${relative(root, file)} contains a local-machine path or address`);
    }
    if (personalHomePath.test(text)) fail(`${relative(root, file)} contains a personal home path`);
  }
  const assistant = new RegExp(`\\b(${phrase("Cod", "ex")}|${phrase("Cla", "ude")}|${phrase("Chat", "GPT")})\\b`);
  if (assistant.test(text)) fail(`${relative(root, file)} contains an assistant signature`);
  const unfinishedMarker = new RegExp(`\\b${phrase("skele", "ton")}\\b`, "i");
  if (unfinishedMarker.test(text)) fail(`${relative(root, file)} contains an unfinished-template marker`);
}

if (errors.length) {
  console.error(`validate failed (${errors.length})`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`validate passed: ${pages.length + 1} core routes, metadata, domain, and source scan`);
