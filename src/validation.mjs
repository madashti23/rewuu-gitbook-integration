// Validation for Rewuu Feedback Form URLs.
//
// A published Rewuu Feedback Forms form link always looks like
// https://rewuu.com/f/<slug>. The block only links to that exact host and
// path prefix, so a configuration mistake can never turn the block into an
// open link to another site.

export const REWUU_FORM_URL_PATTERN = /^https:\/\/rewuu\.com\/f\/[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;

/**
 * @param {unknown} value
 * @returns {boolean}
 */
export function isRewuuFormUrl(value) {
    if (typeof value !== 'string') {
        return false;
    }

    const candidate = value.trim();
    if (!REWUU_FORM_URL_PATTERN.test(candidate)) {
        return false;
    }

    try {
        const url = new URL(candidate);
        return (
            url.protocol === 'https:' &&
            url.hostname === 'rewuu.com' &&
            url.username === '' &&
            url.password === '' &&
            url.pathname.startsWith('/f/') &&
            url.pathname.length > 3 &&
            url.hash === ''
        );
    } catch {
        return false;
    }
}

/**
 * Return the trimmed URL when it is valid, otherwise null.
 *
 * @param {unknown} value
 * @returns {string | null}
 */
export function normalizeRewuuFormUrl(value) {
    return isRewuuFormUrl(value) ? String(value).trim() : null;
}
