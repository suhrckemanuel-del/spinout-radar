// Read a web page as plain text, links kept in [brackets]. For research rounds.
// usage: node src/fetch-text.mjs <url> [maxChars] [startChar]
const [url, max = '4000', start = '0'] = process.argv.slice(2);
const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (research script)' }, redirect: 'follow' });
let h = await r.text();
h = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, ' ');
h = h.replace(/<a [^>]*href="([^"]+)"[^>]*>/gi, ' [$1] ');
const t = h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#\d+;|&\w+;/g, ' ').replace(/\s+/g, ' ');
console.log(r.status, r.url, t.length);
console.log(t.slice(+start, +start + +max));
