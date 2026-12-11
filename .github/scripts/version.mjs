// The workflows read the version from this script's `version` step output.
// With a tag argument, it also fails unless that tag is the manifests' tag.
import { appendFileSync, readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const claudeManifest = 'plugins/welvets/.claude-plugin/plugin.json';
const openaiManifest = 'openai/plugin.json';
const version = read(claudeManifest).version;
const tag = `v${version}`;
const problems = [];

const openaiVersion = read(openaiManifest).version;
if (openaiVersion !== version) {
  problems.push(`${openaiManifest} has version ${openaiVersion}, but ${claudeManifest} has ${version}. Raise both together.`);
}

// Both marketplaces install the plugin folder of the same commit, so the
// manifests' version is the one installed version.
const marketplaces = [
  ['.claude-plugin/marketplace.json', (source) => source],
  ['.agents/plugins/marketplace.json', (source) => (source?.source === 'local' ? source.path : undefined)],
];
for (const [path, sourcePath] of marketplaces) {
  const entry = read(path).plugins?.find((plugin) => plugin.name === 'welvets');
  const found = sourcePath(entry?.source);
  if (found !== './plugins/welvets') {
    problems.push(`${path} must list the welvets plugin with the source ./plugins/welvets, not ${JSON.stringify(entry?.source)}.`);
  }
  if (entry?.version !== undefined && entry.version !== version) {
    problems.push(`${path} lists the welvets plugin at version ${entry.version}, but the manifests are at ${version}.`);
  }
}

const wanted = process.argv[2];
if (wanted !== undefined && wanted !== tag) problems.push(`The manifests are at ${tag}, not ${wanted}.`);

for (const problem of problems) console.log(`::error::${problem}`);
if (problems.length) process.exit(1);

if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\n`);
console.log(`Both manifests are at ${version}, and both marketplaces list ./plugins/welvets.`);
