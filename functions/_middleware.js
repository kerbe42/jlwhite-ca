// Redirect the Cloudflare Pages default hostname (*.pages.dev) to the canonical
// domain. The pages.dev alias serves the whole site OUTSIDE the jlwhite.ca zone,
// so it bypasses the zone bot challenge, AI/scraper rules and WAF, and is
// separately indexable. Bouncing it to jlwhite.ca closes that gap. The custom
// domain (jlwhite.ca / www.jlwhite.ca) does not end in .pages.dev and passes
// straight through; any error falls through to normal serving.
export async function onRequest(context) {
  try {
    const url = new URL(context.request.url);
    if (url.hostname.endsWith(".pages.dev")) {
      const target = "https://jlwhite.ca" + url.pathname + url.search;
      return new Response(null, {
        status: 301,
        headers: { Location: target, "X-Robots-Tag": "noindex" },
      });
    }
  } catch (e) {}
  return context.next();
}
