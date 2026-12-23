// Turns content/deep/*.md into blocks the site can draw. The format is explained in content/deep/README.md.
import fs from 'node:fs';

export function parseDeep(dir) {
  const out = {};
  for (const file of fs.readdirSync(dir).filter(f => /^(day-\d+|sql)\.md$/.test(f)).sort()) {
    let parts, target, fence = null;
    for (const line of fs.readFileSync(dir + file, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
      if (fence) {
        if (line !== '~~~') { fence.lines.push(line); continue; }
        const text = fence.lines.join('\n');
        if (fence.lang === 'out') target.at(-1).out = text;
        else target.push(fence.lang === 'pg' ? { code: text, pg: true } : { code: text });
        fence = null;
        continue;
      }
      let m;
      if ((m = line.match(/^~~~(\w+)$/))) fence = { lang: m[1], lines: [] };
      else if ((m = line.match(/^=== (\w+) (\d+) ?(\w*)$/))) {
        parts = [];
        ((out[m[1]] ??= {})[m[2] - 1] ??= {})[m[3] || 'full'] = parts;
      }
      else if ((m = line.match(/^## (.+)$/))) parts.push({ t: m[1], b: (target = []) });
      else if ((m = line.match(/^\?\? (.+?) \| (.+)$/))) parts.at(-1).b.push({ level: m[1], q: m[2], a: (target = []) });
      else if ((m = line.match(/^@ (.+?) \| (https:\/\/\S+)$/))) target.push({ link: m[2], text: m[1] });
      else if ((m = line.match(/^(-|\d+\.) (.+)$/))) {
        const kind = m[1] === '-' ? 'ul' : 'ol';
        const last = target.at(-1);
        if (last?.[kind]) last[kind].push(m[2]); else target.push({ [kind]: [m[2]] });
      }
      else if (line.trim()) target.push({ p: line });
    }
    if (fence) throw new Error(`${file}: a code block is not closed`);
  }
  return out;
}
