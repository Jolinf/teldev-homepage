/**
 * Makes Word-converted Markdown safe for MDX: outside code, `{`, `}` and `<` start JSX,
 * so they are escaped. Code fences and inline code are left alone.
 */
export function escapeForMdx(md: string) {
  return md
    .split(/(```[\s\S]*?```)/g)
    .map((part, i) => {
      if (i % 2 === 1) return part;
      return part
        .split(/(`[^`\n]*`)/g)
        .map((seg, j) => (j % 2 === 1 ? seg : seg.replace(/([{}<])/g, '\\$1')))
        .join('');
    })
    .join('');
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .slice(0, 80)
    .replace(/-$/, '');
}

export function readTime(md: string) {
  const words = md.replace(/[#>*_`\[\]()!-]/g, ' ').split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

/** YAML-safe double-quoted string. */
export function yamlString(s: string) {
  return JSON.stringify(s);
}
