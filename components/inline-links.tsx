import Link from 'next/link';
import { Fragment } from 'react';

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Renders plain text with [label](/href) links, as used in content/support.ts. */
export function InlineLinks({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(<Fragment key={`t${i}`}>{text.slice(last, i)}</Fragment>);
    parts.push(
      <Link key={`l${i}`} href={m[2] ?? "#"} className="ds-link ds-link--inline">
        {m[1] ?? ""}
      </Link>,
    );
    last = i + m[0].length;
  }
  if (last < text.length) parts.push(<Fragment key="end">{text.slice(last)}</Fragment>);
  return <>{parts}</>;
}

/** The same text with link markup removed, for structured data. */
export function stripLinks(text: string) {
  return text.replace(LINK, '$1');
}
