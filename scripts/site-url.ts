// The site's canonical address, from the build variable VITE_SITE_URL, checked once when the page is built (CONF lens: validated early, never echoed).
// It is written into every page as the canonical link and `og:url`, so it must be a plain public https address: a user name, password, query or
// fragment in it would be published with the page, and a refusal must not repeat the value, which may be exactly the one holding a credential.
// Read by vite.config.ts at build time; nothing here reaches the browser bundle.

/** What a refusal says: the variable, what is accepted, and how to leave it out. It never contains the value. */
const MESSAGE = 'VITE_SITE_URL must be an https address with no user name, password, query or fragment (leave it empty for no canonical link)'

/**
 * The canonical address with exactly one trailing slash, or an empty string when none was given.
 * @param value the build variable, as given (may be undefined or empty)
 * @returns the address to publish, or `''` for no canonical link
 * @throws an error that names the variable and never repeats the value, when the value is not a plain https address
 */
export function canonicalUrl(value: string | undefined): string {
  // Not set: the page simply has no canonical link.
  if (!value) return ''
  // Whitespace and the characters that could leave an attribute or a tag are never part of an address (the same set as before: a value with one is refused).
  if (/[\s"<>]/.test(value)) throw new Error(MESSAGE)
  let url: URL
  try {
    url = new URL(value)
  } catch {
    // Not an address at all.
    throw new Error(MESSAGE)
  }
  // https only, and nothing that can carry a credential.
  if (url.protocol !== 'https:' || url.username !== '' || url.password !== '' || url.search !== '' || url.hash !== '') throw new Error(MESSAGE)
  // One trailing slash, whether or not the value had one.
  return url.href.replace(/\/$/, '') + '/'
}
