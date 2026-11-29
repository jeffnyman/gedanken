import { useEffect, useId, useRef, useState } from "react";
import type { MythVsRecord } from "../../content/schema";
import { parseMarkdown, type MarkdownBlock } from "./markdown";

export interface DeepDiveReaderProps {
  readonly title: string;
  readonly markdown?: string;
  readonly mythVsRecord?: readonly MythVsRecord[];
}

function Block({ block }: { readonly block: MarkdownBlock }) {
  switch (block.type) {
    case "heading":
      if (block.level === 1) return <h3 className="mt-4 text-xl font-semibold text-slate-50">{block.text}</h3>;
      if (block.level === 2) return <h4 className="mt-4 text-lg font-semibold text-slate-100">{block.text}</h4>;
      return <h5 className="mt-3 font-semibold text-slate-200">{block.text}</h5>;
    case "list":
      return (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case "quote":
      return <blockquote className="mt-3 border-l-2 border-observatory-700 pl-3 italic">{block.text}</blockquote>;
    case "paragraph":
      return <p className="mt-3">{block.text}</p>;
  }
}

/** Optional long-form reading drawer ("Read the Full Story"), closed by default (Rule 3). */
export function DeepDiveReader({ title, markdown, mythVsRecord }: DeepDiveReaderProps) {
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const hasContent = (markdown?.trim().length ?? 0) > 0 || (mythVsRecord?.length ?? 0) > 0;

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        disabled={!hasContent}
        className="rounded-md border border-observatory-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-observatory-800 disabled:opacity-40"
      >
        Read the Full Story{hasContent ? null : " (coming soon)"}
      </button>
      {open ? (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/50" onClick={close}>
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            onClick={(event) => event.stopPropagation()}
            className="h-full w-full max-w-xl overflow-y-auto bg-observatory-900 p-6 leading-relaxed text-slate-300 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id={headingId} className="text-2xl font-semibold text-slate-50">
                {title}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="rounded-md px-2 py-1 text-slate-400 hover:text-slate-100"
              >
                Close <span aria-hidden="true">✕</span>
              </button>
            </div>
            {parseMarkdown(markdown ?? "").map((block, i) => (
              <Block key={i} block={block} />
            ))}
            {mythVsRecord && mythVsRecord.length > 0 ? (
              <section className="mt-8">
                <h3 className="text-lg font-semibold text-slate-100">Myth vs. Record</h3>
                <dl className="mt-2 space-y-4">
                  {mythVsRecord.map((entry) => (
                    <div key={entry.myth} className="rounded-lg bg-observatory-800 p-3">
                      <dt>
                        <span className="text-failure" aria-hidden="true">⚠ </span>
                        <span className="font-medium">Myth:</span> {entry.myth}
                      </dt>
                      <dd className="mt-1">
                        <span className="font-medium">Record:</span> {entry.record}
                      </dd>
                      <dd className="mt-1 text-xs text-slate-400">Sources: {entry.sources.join("; ")}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
          </aside>
        </div>
      ) : null}
    </>
  );
}
