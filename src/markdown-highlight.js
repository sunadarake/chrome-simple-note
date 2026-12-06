const INLINE_PATTERN =
  /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(\[[^\]\n]+\]\([^)\n]+\))/g;
const INLINE_CLASSES = ['code', 'bold', 'italic', 'link'];

// 行頭（空白を除く）のスラッシュコマンドだけを対象にする。// コメントや / 単体は含めない
const SLASH_COMMAND_PATTERN = /^(\s*)(\/[A-Za-z0-9][A-Za-z0-9_-]*)/;

/** @param {string} text */
const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * @param {string} className
 * @param {string} text
 */
const wrap = (className, text) =>
  `<span class="md-${className}">${escapeHtml(text)}</span>`;

// 言語指定は見ずに、主要な言語に共通する記法だけを色付けする
const CODE_PATTERN =
  /(\/\/.*|#.*|\/\*.*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)\b)|(\b(?:if|else|elif|for|foreach|while|do|switch|case|break|continue|return|function|def|fn|func|class|struct|const|let|var|import|from|package|public|private|static|void|int|new|try|catch|finally|throw|true|false|null|nil|None|True|False|my|our|local|sub|use|require|unless|until|elsif|last|next|undef|die|defined|eq|ne|lt|gt|le|ge|and|or|not|defer|go|chan|range|map|select|interface|type|default|fallthrough|goto|make)\b)/g;
const CODE_CLASSES = [
  'code-comment',
  'code-string',
  'code-number',
  'code-keyword',
];

/**
 * @param {string} text
 * @param {RegExp} pattern
 * @param {string[]} classes
 */
function highlightMatches(text, pattern, classes) {
  let html = '';
  let lastIndex = 0;
  for (const match of text.matchAll(pattern)) {
    html += escapeHtml(text.slice(lastIndex, match.index));
    const group = match.findIndex((value, i) => i > 0 && value !== undefined);
    html += wrap(classes[group - 1], match[0]);
    lastIndex = match.index + match[0].length;
  }
  return html + escapeHtml(text.slice(lastIndex));
}

/**
 * 行頭（空白を除く）のスラッシュコマンドを色付けし、残りを highlightRest に渡す
 * @param {string} line
 * @param {(text: string) => string} highlightRest
 * @returns {string | null}
 */
function highlightSlashCommand(line, highlightRest) {
  const match = line.match(SLASH_COMMAND_PATTERN);
  if (!match) return null;
  return (
    match[1] +
    wrap('slash-command', match[2]) +
    highlightRest(line.slice(match[0].length))
  );
}

/** @param {string} text */
function highlightCode(text) {
  const highlightTokens = (/** @type {string} */ part) =>
    highlightMatches(part, CODE_PATTERN, CODE_CLASSES);
  return highlightSlashCommand(text, highlightTokens) ?? highlightTokens(text);
}

/** @param {string} text */
function highlightInline(text) {
  return highlightMatches(text, INLINE_PATTERN, INLINE_CLASSES);
}

/** @param {string} line */
function highlightLine(line) {
  const slash = highlightSlashCommand(line, highlightInline);
  if (slash !== null) return slash;
  if (/^#{1,6}\s/.test(line)) return wrap('heading', line);
  if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) return wrap('hr', line);
  if (line.startsWith('>')) return wrap('quote', line);
  const list = line.match(/^(\s*(?:[-*+]|\d+\.)\s)(.*)$/);
  if (list) return wrap('list', list[1]) + highlightInline(list[2]);
  return highlightInline(line);
}

/**
 * textarea の背面に重ねて表示する HTML を作る。
 * 文字は増減させない（textarea と表示位置がずれないようにするため）
 * @param {string} text
 * @returns {string}
 */
export function highlightMarkdown(text) {
  let inCodeBlock = false;
  const html = text
    .split('\n')
    .map((line) => {
      if (line.startsWith('```')) {
        inCodeBlock = !inCodeBlock;
        return wrap('codeblock', line);
      }
      return inCodeBlock
        ? `<span class="md-codeblock">${highlightCode(line)}</span>`
        : highlightLine(line);
    })
    .join('\n');
  // 末尾の改行だけだと pre に最後の空行が表示されず、textarea と高さがずれる
  return text.endsWith('\n') ? `${html} ` : html;
}
