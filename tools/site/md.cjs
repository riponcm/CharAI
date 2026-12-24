// A small Markdown to HTML converter, with no dependencies, for the docs the website shows.
// It covers what those docs use: headings, paragraphs, nested lists, fenced code, tables,
// inline code, bold, italic, links, images and blockquotes. All text is escaped.
//   const { convert } = require('./md.cjs')
//   convert(text, { link, image, codeLink }) -> { html, headings: [{ level, id, html }] }
// link(href) and image(src) give the address to use on the page; codeLink(code) may give an
// address for a piece of inline code (a doc's file name), or null.
const { esc, code, charHtml } = require('./shell.cjs');

const FENCE = /^( *)(```+|~~~+)\s*([\w-]*)\s*$/;
const ITEM = /^( *)([-*]|\d{1,3}\.)( +)(.*)$/;
const HEAD = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const blank = l => !l.trim();
const indent = l => l.length - l.replace(/^ +/, '').length;
const cells = l => l.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
const isSep = l => !!l && l.includes('-') && /^\s*\|?(\s*:?-+:?\s*\|)*\s*:?-+:?\s*\|?\s*$/.test(l) && l.includes('|');

// GitHub's heading anchors: lower case, punctuation dropped, each space a hyphen.
const slug = text => text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '').replace(/ /g, '-');

// A .char script: a header line, or nothing but timed lines and comments.
function isChar(src) {
  const l = src.split('\n').filter(s => s.trim() && !/^\s*#/.test(s));
  if (!l.length) return false;
  if (/^(film "|stage [\w]+=|actor \w+ =|puppet \w+ =|prop \w+ (at|as) )/.test(l[0])) return true;
  return l.every(s => /^\s*\+?\d+(\.\d+)?\s+\w+:( |$)/.test(s));
}
const fenced = (src, lang) => code(lang === 'char' || (!lang && isChar(src)) ? charHtml(src) : esc(src));

function inline(text, o) {
  const keep = [], hold = h => `\u0000${keep.push(h) - 1}\u0000`;
  const fill = s => s.replace(/\u0000(\d+)\u0000/g, (_, i) => fill(keep[+i]));
  const marks = s => esc(s)
    .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*(?=[^\s*])([^*]*?[^\s*])\*(?![*\w])/g, '$1<em>$2</em>');
  const a = (href, body) => `<a href="${esc(href)}">${body}</a>`;
  const run = (s, inLink) => {
    // code first, so nothing inside it is read as Markdown
    s = s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, t, c) => {
      const body = c.replace(/\n/g, ' ').replace(/^ (.*) $/, '$1'), h = !inLink && o.codeLink && o.codeLink(body);
      return hold(h ? a(h, `<code>${esc(body)}</code>`) : `<code>${esc(body)}</code>`);
    });
    s = s.replace(/\\([\\`*_{}[\]()#+\-.!|<>])/g, (_, c) => hold(esc(c)));
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => hold(`<img src="${esc(o.image(src))}" alt="${esc(alt)}" loading="lazy">`));
    s = s.replace(/\[((?:[^[\]]|\[[^\]]*\])+)\]\(([^)\s]+)\)/g, (_, t, href) => hold(a(o.link(href), marks(run(t, true)))));
    if (!inLink) s = s.replace(/\bhttps?:\/\/[^\s<>"'`)\u0000]+[^\s<>"'`).,;:!?\u0000]/g, u => hold(a(o.link(u), esc(u))));
    return s;
  };
  return fill(marks(run(text, false)));
}

function convert(text, opts = {}) {
  const o = { link: h => h, image: s => s, ...opts }, headings = [], seen = new Map();
  const anchor = html => {
    const base = slug(html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
    const n = seen.get(base) || 0; seen.set(base, n + 1); return n ? `${base}-${n}` : base;
  };
  // does a new block start on this line, ending the paragraph above it?
  const starts = (lines, i) => {
    const l = lines[i], m = l.match(ITEM);
    return blank(l) || FENCE.test(l) || HEAD.test(l) || /^\s*>/.test(l) || (m && (!/\d/.test(m[2]) || m[2] === '1.'))
      || (l.trim().startsWith('|') && isSep(lines[i + 1]));
  };
  function blocks(lines, tight) {
    const out = [];
    let i = 0, m;
    while (i < lines.length) {
      const l = lines[i];
      if (blank(l)) { i++; continue; }
      if ((m = l.match(FENCE))) {
        const [, pad, mark, lang] = m, body = [];
        for (i++; i < lines.length && !lines[i].trim().startsWith(mark); i++) body.push(lines[i].slice(Math.min(pad.length, indent(lines[i]))));
        i++; out.push(fenced(body.join('\n'), lang));
      } else if ((m = l.match(HEAD))) {
        const level = m[1].length, html = inline(m[2], o), id = anchor(html);
        headings.push({ level, id, html });
        out.push(`<h${level} id="${esc(id)}">${html}</h${level}>`); i++;
      } else if (/^\s*>/.test(l)) {
        const body = [];
        for (; i < lines.length && /^\s*>/.test(lines[i]); i++) body.push(lines[i].replace(/^\s*> ?/, ''));
        out.push(`<blockquote>${blocks(body)}</blockquote>`);
      } else if (l.trim().startsWith('|') && isSep(lines[i + 1])) {
        const head = cells(l), rows = [];
        for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) rows.push(cells(lines[i]));
        const named = head.some(c => c);
        out.push(`<div class="s-table" tabindex="0"><table>${named ? `<thead><tr>${head.map(c => `<th scope="col">${inline(c, o)}</th>`).join('')}</tr></thead>` : ''}<tbody>\n${rows.map(r => `<tr>${head.map((_, k) => `<td>${inline(r[k] || '', o)}</td>`).join('')}</tr>`).join('\n')}\n</tbody></table></div>`);
      } else if ((m = l.match(ITEM))) {
        const base = m[1].length, ordered = /\d/.test(m[2]), start = ordered ? parseInt(m[2], 10) : 1, items = [];
        let loose = false;
        while (i < lines.length && (m = lines[i].match(ITEM)) && m[1].length === base && /\d/.test(m[2]) === ordered) {
          const col = base + m[2].length + m[3].length, body = [m[4]];
          for (i++; i < lines.length; i++) {
            const n = lines[i];
            if (blank(n)) {
              let j = i + 1; while (j < lines.length && blank(lines[j])) j++;
              if (j < lines.length && indent(lines[j]) > base) { body.push(''); continue; }
              const k = j < lines.length && lines[j].match(ITEM);
              if (k && k[1].length === base && /\d/.test(k[2]) === ordered) { loose = true; i = j; }
              break;
            }
            if (indent(n) > base) body.push(n.slice(Math.min(col, indent(n))));
            else if (!starts(lines, i) && !ITEM.test(n) && body.at(-1) !== '') body.push(n.trim());  // a wrapped line
            else break;
          }
          items.push(body);
        }
        const tag = ordered ? 'ol' : 'ul';
        out.push(`<${tag}${start > 1 ? ` start="${start}"` : ''}>\n${items.map(b => `<li>${blocks(b, !loose)}</li>`).join('\n')}\n</${tag}>`);
      } else {
        const body = [l.trim()];
        for (i++; i < lines.length && !starts(lines, i); i++) body.push(lines[i].trim());
        const html = inline(body.join('\n'), o);
        out.push(tight ? html : `<p>${html}</p>`);
      }
    }
    return out.join('\n');
  }
  const html = blocks(text.replace(/\r\n/g, '\n').replace(/\t/g, '  ').split('\n'));
  return { html, headings };
}
module.exports = { convert, slug, isChar };
