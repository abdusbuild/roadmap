// Turns content/english.txt into one speaking session per plan day.
export function parseEnglish(text) {
  return text.trim().split(/^# /m).filter(Boolean).map(block => {
    const [title, ...lines] = block.trim().split('\n');
    const day = { t: title, p: [], x: [], plus: '', s: '', talk: '', c: [] };
    for (const l of lines) {
      if (l.startsWith('x ')) day.x.push(l.slice(2).split(' | '));
      else if (l.startsWith('+ ')) day.plus = l.slice(2);
      else if (l.startsWith('S: ')) day.s = l.slice(3);
      else if (l.startsWith('T: ')) day.talk = l.slice(3);
      else if (l === 'R: own') day.own = true;       // the task sets its own length
      else if (l.startsWith('C: ')) day.c = l.slice(3).split(' | ');
      else day.p.push(l);
    }
    if (!day.p.length || !day.s || !day.talk || day.c.length !== 2 || day.x.some(x => x.length !== 2))
      throw new Error(`English session "${title}" is incomplete`);
    return day;
  });
}
