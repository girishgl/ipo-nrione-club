import { SectionTitle, Surface } from "@/components/ui";

export function LoadingState({
  eyebrow = "Live Data",
  title = "Loading IPO feed",
  body = "Pulling the latest board from the live API.",
}: {
  eyebrow?: string;
  title?: string;
  body?: string;
}) {
  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 sm:py-10">
      <Surface className="p-7 sm:p-8">
        <SectionTitle eyebrow={eyebrow} title={title} body={body} />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-3xl border border-[color:var(--line)] bg-white/70"
            />
          ))}
        </div>
      </Surface>
    </main>
  );
}

export function ErrorState({
  title = "Could not load live IPO data",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 sm:py-10">
      <Surface className="p-7 sm:p-8">
        <SectionTitle eyebrow="Live Data" title={title} body={message} />
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex rounded-full border border-teal-700/15 bg-teal-700/10 px-5 py-3 text-sm font-semibold text-teal-900"
          >
            Retry
          </button>
        ) : null}
      </Surface>
    </main>
  );
}

export function EmptyState({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 sm:py-10">
      <Surface className="p-7 sm:p-8">
        <SectionTitle eyebrow="Live Data" title={title} body={body} />
      </Surface>
    </main>
  );
}
