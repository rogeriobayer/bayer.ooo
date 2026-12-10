const yaml = require('js-yaml');

// Our content format is YAML front matter followed by Markdown. Parse it directly:
// gray-matter loads removed safeLoad/safeDump APIs even with a custom engine.
module.exports = source => {
  const text = source.replace(/^\uFEFF/, '');
  if (!/^---[ \t]*\r?\n/.test(text)) return { data: {}, content: text };
  const match = text.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/);
  if (!match) throw new Error('Unclosed YAML front matter');
  const data = yaml.load(match[1]) || {};
  if (typeof data !== 'object' || Array.isArray(data)) throw new Error('Front matter must be a mapping');
  return { data, content: text.slice(match[0].length) };
};
