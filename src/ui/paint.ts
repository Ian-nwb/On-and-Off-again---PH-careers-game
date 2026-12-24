/* Just enough colour to see where a text ends and a tag begins. */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const CSS = /(\/\*[^]*?(?:\*\/|$))|("[^"\n]*"?|'[^'\n]*'?)|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|fr|s|ms|deg)?\b)|([a-z-]+)(?=\s*:)|([.#]?[a-zA-Z][\w-]*)(?=[^{};]*\{)/g;
const CODE =
  /(<!--[^]*?(?:-->|$)|\/\*[^]*?(?:\*\/|$)|(?<![:"'])\/\/[^\n]*)|("[^"\n]*"?|'[^'\n]*'?|`[^`]*`?)|(\b\d+(?:\.\d+)?\b)|(<\/?[A-Za-z][\w.]*|\/?>)|\b(const|let|var|function|return|if|else|for|of|in|while|new|class|extends|import|export|from|default|async|await|try|catch|throw|true|false|null|undefined|typeof|public|private|static|void|int|string|var|using|namespace|interface|package|final|record)\b/g;
const SQL = /(--[^\n]*)|('[^'\n]*'?)|(\b\d+(?:\.\d+)?\b)|\b(COUNT|SUM|AVG|MIN|MAX|ROUND|SUBSTR|LENGTH|TRIM|UPPER|LOWER|REPLACE|COALESCE|ABS)\b(?=\s*\()|\b(SELECT|FROM|WHERE|GROUP|BY|ORDER|HAVING|LIMIT|JOIN|LEFT|INNER|ON|AS|AND|OR|NOT|IN|LIKE|BETWEEN|IS|NULL|DISTINCT|CASE|WHEN|THEN|ELSE|END|DESC|ASC|EXISTS|INSERT|INTO|VALUES|UPDATE|SET|DELETE)\b/gi;

/** HTML with little marks for comments, texts, numbers, tags and keywords. The file name says which language it is. */
export function paint(code: string, file: string): string {
  const rule = /\.css$/.test(file) ? CSS : /\.sql$/.test(file) ? SQL : CODE;
  let out = '';
  let last = 0;
  for (const m of code.matchAll(rule)) {
    out += esc(code.slice(last, m.index));
    const kind = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 't' : 'k';
    out += `<i class="${kind}">${esc(m[0])}</i>`;
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last)) + '\n';
}
