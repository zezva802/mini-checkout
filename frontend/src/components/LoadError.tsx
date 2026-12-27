export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="space-y-3">
      <p>We couldn't load the products. Check that the API is running.</p>
      <button type="button" className="underline" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
