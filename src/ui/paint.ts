/* Just enough colour to see where a text ends and a tag begins. */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const CSS = /(\/\*[^]*?(?:\*\/|$))|("[^"\n]*"?|'[^'\n]*'?)|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|fr|s|ms|deg)?\b)|([a-z-]+)(?=\s*:)|([.#]?[a-zA-Z][\w-]*)(?=[^{};]*\{)/g;
const CODE =
  /(<!--[^]*?(?:-->|$)|\/\*[^]*?(?:\*\/|$)|(?<![:"'])\/\/[^\n]*)|("[^"\n]*"?|'[^'\n]*'?|`[^`]*`?)|(\b\d+(?:\.\d+)?\b)|(<\/?[A-Za-z][\w.]*|\/?>)|\b(const|let|var|function|return|if|else|for|of|in|while|new|class|extends|import|export|from|default|async|await|try|catch|throw|true|false|null|undefined|typeof|interface|type)\b/g;
/** C# and Java are close enough to share one rule. Attributes and annotations get the colour of the tags. */
const TYPED =
  /(\/\*[^]*?(?:\*\/|$)|(?<![:"'])\/\/[^\n]*)|(\$?"[^"\n]*"?|'[^'\n]*'?)|(\b\d+(?:\.\d+)?[mMfFdDL]?\b)|(@[A-Z]\w*|(?<=^\s*\[|, )[A-Z]\w*(?=[^\n;]*\]\s*$)|(?<=\[)From[A-Z]\w*)|\b(public|private|protected|static|final|void|class|record|interface|enum|new|return|if|else|for|foreach|while|in|var|int|long|double|decimal|bool|boolean|string|char|true|false|null|this|throw|try|catch|finally|async|await|using|import|package|namespace|get|set|extends|implements|switch|case|default|break|abstract|override|readonly|throws|required)\b/gm;
/** Everything that writes its comments with a hash: Python, shell, YAML, config files. */
const HASHED = /((?<![\w'"&$])#[^\n]*)|(f?"[^"\n]*"?|f?'[^'\n]*'?)|(\b\d+(?:\.\d+)?\b)|((?<=^[ -]*)[\w.-]+(?=:(?:\s|$)))|\b(import|from|as|def|return|if|elif|else|for|in|while|not|and|or|is|with|class|True|False|None|lambda|try|except|raise|assert|echo|sudo|then|fi|do|done|FROM|WORKDIR|COPY|RUN|EXPOSE|CMD)\b/gm;
const SQL = /(--[^\n]*)|('[^'\n]*'?)|(\b\d+(?:\.\d+)?\b)|\b(COUNT|SUM|AVG|MIN|MAX|ROUND|SUBSTR|LENGTH|TRIM|UPPER|LOWER|REPLACE|COALESCE|ABS)\b(?=\s*\()|\b(SELECT|FROM|WHERE|GROUP|BY|ORDER|HAVING|LIMIT|JOIN|LEFT|INNER|ON|AS|AND|OR|NOT|IN|LIKE|BETWEEN|IS|NULL|DISTINCT|CASE|WHEN|THEN|ELSE|END|DESC|ASC|EXISTS|INSERT|INTO|VALUES|UPDATE|SET|DELETE)\b/gi;
const NONE = /(?!)/g;

const ruleOf = (file: string): RegExp =>
  /\.css$/.test(file)
    ? CSS
    : /\.sql$/.test(file)
      ? SQL
      : /\.(cs|java)$/.test(file)
        ? TYPED
        : /\.(py|sh|ya?ml|conf|cfg|properties|env)$|^\.|^Dockerfile$/.test(file)
          ? HASHED
          : /\.(txt|md|csv|log)$/.test(file)
            ? NONE
            : CODE;

/** HTML with little marks for comments, texts, numbers, tags and keywords. The file name says which language it is. */
export function paint(code: string, file: string): string {
  let out = '';
  let last = 0;
  for (const m of code.matchAll(ruleOf(file))) {
    out += esc(code.slice(last, m.index));
    const kind = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 't' : 'k';
    out += `<i class="${kind}">${esc(m[0])}</i>`;
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last)) + '\n';
}

/** The same for code with gaps like {{1}}: the pieces between the gaps, each of them complete HTML. */
export function paintPieces(code: string, file: string): string[] {
  const HOLE = '\uE000';
  const html = paint(code.replace(/\{\{\d+\}\}/g, HOLE), file).replace(/\n$/, '');
  const out = [''];
  let open = '';
  for (const part of html.split(/(<i class="\w">|<\/i>|\uE000)/)) {
    if (part === HOLE) {
      if (open) out[out.length - 1] += '</i>';
      out.push(open);
      continue;
    }
    if (part.startsWith('<i ')) open = part;
    if (part === '</i>') open = '';
    out[out.length - 1] += part;
  }
  return out;
}
