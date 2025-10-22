'use client';

import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-8 text-center">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-destructive">
              Application Error
            </h1>
            <p className="text-muted-foreground">
              An unexpected error occurred. This is a global error boundary.
            </p>
          </div>
          {error?.message && (
            <div className="w-full max-w-2xl rounded-md bg-muted p-4 text-left">
              <h2 className="font-semibold text-destructive">Error Details:</h2>
              <pre className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                <code>{error.message}</code>
              </pre>
            </div>
          )}
          <Button onClick={() => reset()}>Try again</Button>
        </div>
      </body>
    </html>
  );
}
