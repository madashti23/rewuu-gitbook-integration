# Rewuu Feedback Forms — GitBook integration

Rewuu Feedback Forms is AI customer feedback software. This GitBook integration adds a
**Rewuu Feedback Form** block to published GitBook docs pages, so readers can open your
feedback form and share their experience in their own words.

The block renders a small card with a link to your published Rewuu Feedback Forms form.
No scripts are added to your docs pages.

## What it does

- Adds a `Rewuu Feedback Form` block to the GitBook editor's inline palette.
- Renders a clean card with a short description and a link to your form.
- Reads the form link from the integration configuration (`form_url`).
- Accepts only links that start with `https://rewuu.com/f/`.
- Adds no scripts, no cookies, and no third-party code to your docs.

## Requirements

- A GitBook account and a GitBook site or space.
- A published Rewuu Feedback Forms form link, for example
  `https://rewuu.com/f/your-form`.

## Configuration

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `form_url` | string | Yes | Link to your published Rewuu Feedback Forms form. Must start with `https://rewuu.com/f/`. |

You can set `form_url` for a site or for a space when installing the integration.
If the value is missing or does not match a Rewuu form link, the block shows a short
setup message instead of a link.

## Install and publish with the GitBook CLI

1. Install the CLI: `npm install -g @gitbook/cli`
2. Create a personal access token in your GitBook developer settings
   (https://app.gitbook.com/account/developer) and authenticate:
   `gitbook auth`
3. Replace the `organization` value in `gitbook-manifest.yaml` with your GitBook
   organization id.
4. Publish the integration: `gitbook integration publish`
5. Install it from the link printed by the CLI, open your site or space, set
   `form_url`, then type `/` in the editor and insert **Rewuu Feedback Form**.

To make the integration available to other organizations, keep `visibility: public`
and follow GitBook's submit-for-review process:
https://gitbook.com/docs/developers/integrations/submit-your-app-for-review

## Develop and test locally

```bash
npm test                 # node --test (URL validation, manifest checks, wording scan)
npm run scan:wording     # public wording contract scan
gitbook integration dev  # optional: run the local GitBook development server
```

The URL validator lives in `src/validation.mjs` and is shared by the block and the
tests. `src/index.ts` defines the integration with `createIntegration` and the
component with `createComponent` from `@gitbook/runtime`.

## Project layout

```text
gitbook-manifest.yaml   Integration manifest
src/index.ts            createIntegration + Rewuu Feedback Form block
src/validation.mjs      https://rewuu.com/f/... URL validation
assets/logo.png         Integration icon
assets/logo.svg         Editable vector source
test/integration.test.mjs
scripts/wording-scan.mjs
```

## Links

- Website: https://rewuu.com
- Docs: https://rewuu.com/docs
- Privacy: https://rewuu.com/privacy
- Terms: https://rewuu.com/terms

## License

MIT — see [LICENSE](LICENSE).
