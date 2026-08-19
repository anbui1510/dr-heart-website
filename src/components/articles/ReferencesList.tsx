interface Reference {
  citation: string;
  url?: string | null;
  source: string;
}

interface ReferencesListProps {
  references: Reference[];
}

export function ReferencesList({ references }: ReferencesListProps) {
  if (references.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-xl font-semibold text-[var(--color-primary)]">
        Tài liệu tham khảo
      </h2>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-[var(--color-text)]">
        {references.map((ref, i) => (
          <li key={i}>
            <span className="mr-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-[var(--color-text-muted)]">
              {ref.source}
            </span>
            {ref.url ? (
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--color-accent)] hover:underline"
              >
                {ref.citation}
              </a>
            ) : (
              ref.citation
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
