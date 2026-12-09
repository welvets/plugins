// The workflows read the version from this script's `version` step output.
// With a tag argument, it also fails unless that tag is the manifests' tag.
import { appendFileSync, readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const version = read('plugins/welvets/.claude-plugin/plugin.json').version;
const tag = `v${version}`;
const problems = [];

const openaiVersion = read('plugins/welvets/plugin.json').version;
if (openaiVersion !== version) {
  problems.push(`plugins/welvets/plugin.json has version ${openaiVersion}, but plugins/welvets/.claude-plugin/plugin.json has ${version}. Raise both together.`);
}

for (const path of ['.claude-plugin/marketplace.json', '.agents/plugins/marketplace.json']) {
  const ref = read(path).plugins?.find((plugin) => plugin.name === 'welvets')?.source?.ref;
  if (ref !== tag) problems.push(`${path} points the welvets plugin at ${ref ?? 'no ref'}, not ${tag}.`);
}

const wanted = process.argv[2];
if (wanted !== undefined && wanted !== tag) problems.push(`The manifests are at ${tag}, not ${wanted}.`);

for (const problem of problems) console.log(`::error::${problem}`);
if (problems.length) process.exit(1);

if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\n`);
console.log(`Both manifests are at ${version}, and both marketplaces point at ${tag}.`);
