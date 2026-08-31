import * as React from 'react';
import { Search as SearchGlyph, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchProps
  extends Omit<React.ComponentProps<'input'>, 'onChange' | 'value' | 'type'> {
  /** @deprecated Legacy styling hint kept so existing call sites compile. */
  type?: string;
  value?: string;
  placeholder?: string;
  /** Fired on every keystroke with the raw input event. */
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Clear handler, or `true` to show the affordance with default behaviour. */
  onClear?: (() => void) | boolean;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  debounceSearch?: boolean;
  width?: string;
}

/** Search input with a leading glyph and a clear affordance. */
const Search = React.forwardRef<HTMLInputElement, SearchProps>(
  (
    {
      className, value, onChange, onClear, placeholder = 'Search',
      version: _version, debounceSearch: _debounce, type: _type, width, style, ...props
    },
    ref
  ) => (
    <div className={cn('relative inline-flex items-center', className)} style={width ? { width, ...style } : style}>
      <SearchGlyph className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" aria-hidden />
      <input
        ref={ref}
        type="search"
        role="searchbox"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="h-9 w-full rounded-md border border-border bg-[var(--input-background)] pl-9 pr-9 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:appearance-none"
        {...props}
      />
      {!!value && onClear && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            if (typeof onClear === 'function') onClear();
            // `onClear === true` opts into the affordance without a handler;
            // emit a synthetic empty change so controlled callers still reset.
            else onChange?.({ target: { value: '' } } as React.ChangeEvent<HTMLInputElement>);
          }}
          className="absolute right-2 rounded-sm p-1 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
);
Search.displayName = 'Search';

export { Search };
