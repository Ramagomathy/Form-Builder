import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.ComponentProps<'textarea'> {
  /** `true`, or a validation message to display beneath the field. */
  error?: boolean | string;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, version: _version, ...props }, ref) => {
    const hasError = Boolean(error);
    const message = typeof error === 'string' && error ? error : null;
    return (
      <>
        <textarea
          ref={ref}
          className={cn(
            'flex min-h-[80px] w-full rounded-md border border-border bg-[var(--input-background)] px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50',
            hasError && 'border-destructive focus-visible:ring-destructive',
            className
          )}
          aria-invalid={hasError || undefined}
          {...props}
        />
        {message && <p className="mt-1 text-xs text-destructive">{message}</p>}
      </>
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
