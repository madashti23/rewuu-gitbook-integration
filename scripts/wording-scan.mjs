#!/usr/bin/env node
// Public wording check for the Rewuu Feedback Forms GitBook integration.
//
// Allowed public strings: Company "Rewuu", Product "Rewuu Feedback Forms",
// Category "AI customer feedback software".
//
// Banned: interview, AI survey generator, CSAT, NPS, ratings, feedback
// analytics, competitor names, internal model/architecture details, and any
// talk of backlinks, dofollow/nofollow, SEO, link building, rankings or
// traffic. Run before anything is published.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const WORDING_TARGETS = [
    'README.md',
    'gitbook-manifest.yaml',
    'LICENSE',
    'package.json',
    'tsconfig.json',
    'src/index.ts',
    'src/validation.mjs',
    'assets/logo.svg',
];

const banned = [
    // Product-category words that are not ours.
    ['interview', /\binterview(?:s|ed|ing)?\b/i],
    ['AI survey generator', /\bAI survey generator\b/i],
    ['CSAT', /\bCSAT\b/i],
    ['NPS', /\bNPS\b/i],
    ['ratings', /\bratings?\b/i],
    ['feedback analytics', /\bfeedback analytics?\b/i],
    ['survey product wording', /\bsurvey (?:tool|platform|software|maker|builder)\b/i],

    // Competing products.
    [
        'competitor name',
        /\b(?:Typeform|SurveyMonkey|Qualtrics|Google Forms|Jotform|Hotjar|Medallia|Delighted|AskNicely|Survicate|Formbricks|Fillout|Nicereply|Zonka|GetFeedback|Alchemer|SoGoSurvey|LimeSurvey)\b/i,
    ],

    // Internal model / architecture detail.
    [
        'model or provider name',
        /\b(?:GPT(?:-[0-9A-Za-z.]+)?|ChatGPT|OpenAI|Anthropic|Claude|Gemini|Llama|Mistral|DeepSeek|LLM|prompt(?:s|ing)?|embedding(?:s)?|transformer|fine-tun(?:e|ed|ing)|vector (?:store|database)|inference)\b/i,
    ],

    // Link / visibility talk.
    ['backlink talk', /\b(?:backlinks?|dofollow|nofollow|do-follow|no-follow|link building|link-building|off-page)\b/i],
    ['SEO', /\bSEO\b/i],
    ['rankings', /\brank(?:ing|ings)\b/i],
    ['traffic', /\btraffic\b/i],
    ['domain authority', /\b(?:domain authority|page ?rank|DR|DA)\b/],

    // A real API key must never be committed.
    ['hardcoded API key', /\brwu_[A-Za-z0-9]{20,}\b/],
];

export async function scanPublicWording() {
    const failures = [];
    const scanned = [];

    for (const target of WORDING_TARGETS) {
        let text;
        try {
            text = await readFile(join(root, target), 'utf8');
        } catch {
            failures.push(`missing public-copy file: ${target}`);
            continue;
        }
        scanned.push(target);

        const lines = text.split('\n');
        lines.forEach((line, index) => {
            for (const [label, pattern] of banned) {
                const match = line.match(pattern);
                if (match) failures.push(`${target}:${index + 1}: ${label} — "${match[0]}"`);
            }
        });
    }

    return { failures, scanned };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const { failures, scanned } = await scanPublicWording();
    if (failures.length > 0) {
        console.error('Public wording contract FAILED:');
        for (const failure of failures) console.error('  - ' + failure);
        process.exit(1);
    }
    console.log(`Public wording OK (${scanned.length} files, ${banned.length} patterns, 0 matches).`);
}
