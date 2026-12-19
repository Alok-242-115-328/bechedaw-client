export default function Loading() {
  return (
    <div className="container-shell py-16">
      <div className="mx-auto max-w-md card p-8 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand/20 border-t-brand" />
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Loading Bechedaw...</p>
      </div>
    </div>
  );
}
