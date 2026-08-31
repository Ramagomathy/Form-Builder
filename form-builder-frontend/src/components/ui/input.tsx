import * as React from 'react';
import { cn } from '@/lib/utils';

const baseInput =
  'flex h-9 w-full rounded-md border border-border bg-[var(--input-background)] px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => (
    <input type={type} ref={ref} className={cn(baseInput, className)} {...props} />
  )
);
Input.displayName = 'Input';

export interface TextInputProps extends Omit<React.ComponentProps<'input'>, 'size'> {
  /** `true`, or a validation message to display beneath the field. */
  error?: boolean | string;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
  /** @deprecated Legacy sizing prop. */
  size?: string;
}

/**
 * Compatibility wrapper matching the previous library's TextInput signature.
 * New code should use `Input` directly.
 */
const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ className, error, version: _version, size: _size, ...props }, ref) => {
    const hasError = Boolean(error);
    const message = typeof error === 'string' && error ? error : null;
    return (
      <>
        <Input
          ref={ref}
          className={cn(hasError && 'border-destructive focus-visible:ring-destructive', className)}
          aria-invalid={hasError || undefined}
          {...props}
        />
        {message && <p className="mt-1 text-xs text-destructive">{message}</p>}
      </>
    );
  }
);
TextInput.displayName = 'TextInput';

export { Input, TextInput };
