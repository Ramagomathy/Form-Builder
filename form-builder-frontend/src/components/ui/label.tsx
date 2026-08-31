import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const labelVariants = cva(
  'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
);

const Label = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root ref={ref} className={cn(labelVariants(), className)} {...props} />
));
Label.displayName = LabelPrimitive.Root.displayName;

export interface FieldLabelProps
  extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> {
  required?: boolean;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
}

/** Compatibility wrapper matching the previous library's FieldLabel signature. */
const FieldLabel = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  FieldLabelProps
>(({ className, required, version: _version, children, ...props }, ref) => (
  <Label ref={ref} className={cn('mb-1.5 block', className)} {...props}>
    {children}
    {required && <span className="ml-0.5 text-destructive">*</span>}
  </Label>
));
FieldLabel.displayName = 'FieldLabel';

export { Label, FieldLabel, labelVariants };
