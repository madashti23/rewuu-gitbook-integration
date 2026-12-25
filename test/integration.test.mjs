import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { isRewuuFormUrl, normalizeRewuuFormUrl } from '../src/validation.mjs';
import { scanPublicWording } from '../scripts/wording-scan.mjs';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('accepts published https://rewuu.com/f/... links', () => {
    assert.equal(isRewuuFormUrl('https://rewuu.com/f/demo'), true);
    assert.equal(isRewuuFormUrl('https://rewuu.com/f/feedback-2026'), true);
    assert.equal(isRewuuFormUrl('  https://rewuu.com/f/abc123_  '), true);
    assert.equal(normalizeRewuuFormUrl(' https://rewuu.com/f/demo '), 'https://rewuu.com/f/demo');
});

test('rejects anything that is not a Rewuu form link', () => {
    const bad = [
        '',
        null,
        undefined,
        123,
        'https://rewuu.com/f/',
        'https://rewuu.com/f',
        'https://rewuu.com/other/demo',
        'http://rewuu.com/f/demo',
        'https://www.rewuu.com/f/demo',
        'https://rewuu.com.evil.example/f/demo',
        'https://evil.example/f/demo',
        'https://rewuu.com/f/../admin',
        'https://rewuu.com/f/demo?next=https://evil.example',
        'https://rewuu.com/f/demo#section',
        'https://user:pass@rewuu.com/f/demo',
        'javascript:alert(1)',
        'https://rewuu.com/f/demo/extra',
    ];
    for (const value of bad) {
        assert.equal(isRewuuFormUrl(value), false, `expected invalid: ${String(value)}`);
        assert.equal(normalizeRewuuFormUrl(value), null);
    }
});

test('manifest declares the integration fields GitBook needs', async () => {
    const manifest = await read('gitbook-manifest.yaml');

    assert.match(manifest, /^name: rewuu-feedback-forms$/m);
    assert.match(manifest, /^title: Rewuu Feedback Forms$/m);
    assert.match(manifest, /^visibility: public$/m);
    assert.match(manifest, /^script: \.\/src\/index\.ts$/m);
    assert.match(manifest, /^scopes: \[\]$/m);
    assert.match(manifest, /^description: .*Rewuu Feedback Forms.*$/m);
    assert.match(manifest, /^summary: \|/m);
    assert.match(manifest, /^icon: \.\/assets\/logo\.png$/m);
    assert.match(manifest, /^organization: [A-Za-z0-9_-]+$/m);
    assert.match(manifest, /^blocks:\n(?: {2}.*\n)*? {2}- id: rewuu-feedback-form$/m);
    assert.match(manifest, /^externalLinks:\n(?: {2}.*\n)*? {4}url: https:\/\/rewuu\.com$/m);

    for (const url of [
        'https://rewuu.com',
        'https://rewuu.com/privacy',
        'https://rewuu.com/terms',
        'https://rewuu.com/docs',
    ]) {
        assert.ok(manifest.includes(url), `manifest should link ${url}`);
    }

    // form_url is configured for both a site and a space, and is required.
    assert.equal((manifest.match(/^ {6}form_url:$/gm) || []).length, 2);
    assert.equal((manifest.match(/^ {8}type: string$/gm) || []).length, 2);
    assert.equal((manifest.match(/^ {4}required:$/gm) || []).length, 2);
    assert.equal((manifest.match(/^ {6}- form_url$/gm) || []).length, 2);
    assert.match(manifest, /Must start with https:\/\/rewuu\.com\/f\//);
});

test('source uses @gitbook/runtime and the block id matches the manifest', async () => {
    const src = await read('src/index.ts');
    const manifest = await read('gitbook-manifest.yaml');

    assert.match(src, /from '@gitbook\/runtime'/);
    assert.match(src, /createIntegration/);
    assert.match(src, /createComponent/);
    assert.match(src, /componentId: 'rewuu-feedback-form'/);
    assert.match(src, /type: 'block'/);
    assert.match(src, /type: 'link'/);
    assert.match(src, /target: \{ url: formUrl \}/);
    assert.match(src, /isRewuuFormUrl/);
    assert.ok(manifest.includes("id: rewuu-feedback-form"));
});

test('block injects no scripts and makes no network calls', async () => {
    const files = ['src/index.ts', 'src/validation.mjs'];
    const forbidden = [
        /<script/i,
        /\bdocument\b/,
        /\bwindow\b/,
        /\blocalStorage\b/,
        /\bXMLHttpRequest\b/,
        /\bnew Image\b/,
        /\beval\s*\(/,
        /\binnerHTML\b/,
        /\bfetch\s*\(/,
        /\baxios\b/,
    ];

    for (const file of files) {
        const text = await read(file);
        for (const pattern of forbidden) {
            assert.equal(pattern.test(text), false, `${file} must not match ${pattern}`);
        }
    }
});

test('integration icon is the clean Rewuu mark', async () => {
    const logo = await read('assets/logo.svg');
    const info = await stat(fileURLToPath(new URL('../assets/logo.svg', import.meta.url)));

    assert.ok(info.size > 500, 'logo.svg should not be empty');
    assert.match(logo, /aria-label="Rewuu"/);
    assert.match(logo, /viewBox="0 0 64 64"/);
    assert.equal(/stroke=/.test(logo), false, 'logo should not carry a square border stroke');
});

test('package metadata matches the public contract', async () => {
    const pkg = JSON.parse(await read('package.json'));

    assert.equal(pkg.license, 'MIT');
    assert.equal(pkg.type, 'module');
    assert.equal(pkg.private, true);
    assert.match(pkg.description, /Rewuu Feedback Forms/);
    assert.equal(pkg.dependencies['@gitbook/runtime'] !== undefined, true);
});

test('public wording scan passes with zero banned terms', async () => {
    const { failures, scanned } = await scanPublicWording();
    assert.deepEqual(failures, []);
    assert.ok(scanned.includes('README.md'));
    assert.ok(scanned.includes('gitbook-manifest.yaml'));
    assert.ok(scanned.includes('src/index.ts'));
});
