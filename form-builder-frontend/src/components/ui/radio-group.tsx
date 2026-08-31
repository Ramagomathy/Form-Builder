import * as React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

const RadioGroup = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root ref={ref} className={cn('grid gap-2', className)} {...props} />
));
RadioGroup.displayName = 'RadioGroup';

const RadioGroupItem = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Item
    ref={ref}
    className={cn(
      'aspect-square h-4 w-4 rounded-full border border-primary text-primary shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  >
    <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
      <Circle className="h-2 w-2 fill-current text-current" />
    </RadioGroupPrimitive.Indicator>
  </RadioGroupPrimitive.Item>
));
RadioGroupItem.displayName = 'RadioGroupItem';

export interface RadioProps extends Omit<React.ComponentProps<'input'>, 'type'> {
  label?: React.ReactNode;
  /** `inline-block` lays the control out inline; anything else stacks it. */
  radioDisplayType?: 'inline-block' | 'block' | string;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
}

/**
 * Standalone radio with an optional inline label, matching the previous
 * library's `Radio` signature (uncontrolled `checked`/`onChange` semantics).
 */
const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ className, label, radioDisplayType = 'inline-block', version: _version, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    return (
      <span
        className={cn(
          'items-center gap-2',
          radioDisplayType === 'inline-block' ? 'inline-flex' : 'flex'
        )}
      >
        <input
          ref={ref}
          id={inputId}
          type="radio"
          className={cn(
            'h-4 w-4 shrink-0 cursor-pointer accent-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
          {...props}
        />
        {label != null && (
          <label htmlFor={inputId} className="cursor-pointer text-sm leading-none">
            {label}
          </label>
        )}
      </span>
    );
  }
);
Radio.displayName = 'Radio';

export { RadioGroup, RadioGroupItem, Radio };
