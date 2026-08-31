import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Icon } from './icon';

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline: 'border border-border bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground border border-border shadow-sm hover:bg-muted',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-6',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

/**
 * Maps the legacy `buttonType` prop of the previous component library onto
 * shadcn/ui variants, so existing call sites keep working unchanged.
 */
const LEGACY_VARIANT: Record<string, VariantProps<typeof buttonVariants>['variant']> = {
  primary: 'default',
  secondary: 'secondary',
  tertiary: 'ghost',
  light: 'outline',
  outline: 'outline',
  danger: 'destructive',
  delete: 'destructive',
  destructive: 'destructive',
  link: 'link',
};

const LEGACY_SIZE: Record<string, VariantProps<typeof buttonVariants>['size']> = {
  tiny: 'sm',
  small: 'sm',
  medium: 'default',
  large: 'lg',
  regular: 'default',
};

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size'>,
    Omit<VariantProps<typeof buttonVariants>, 'size'> {
  asChild?: boolean;
  size?: VariantProps<typeof buttonVariants>['size'] | keyof typeof LEGACY_SIZE;
  /** @deprecated Legacy compatibility prop. Prefer `variant`. */
  buttonType?: keyof typeof LEGACY_VARIANT | string;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
  /**
   * Leading icon. Accepts a rendered node, or an icon *name* string for
   * compatibility with call sites migrated from the previous library.
   */
  icon?: React.ReactNode | string;
  isLoading?: boolean;
  isFullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className, variant, size, asChild = false, buttonType,
      version: _version, icon, isLoading = false, isFullWidth,
      children, disabled, ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'button';
    // A bare string is an icon name, not a label — resolve it rather than
    // rendering it as text next to the button's children.
    const leadingIcon =
      typeof icon === 'string' ? <Icon icon={icon} size="small" /> : icon;
    const resolvedVariant = variant ?? (buttonType ? LEGACY_VARIANT[buttonType] ?? 'default' : undefined);
    const resolvedSize =
      size && size in LEGACY_SIZE
        ? LEGACY_SIZE[size as keyof typeof LEGACY_SIZE]
        : (size as VariantProps<typeof buttonVariants>['size']);

    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant: resolvedVariant, size: resolvedSize }), isFullWidth && 'w-full', className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? <Loader2 className="animate-spin" aria-hidden /> : leadingIcon}
        {children}
      </Comp>
    );
  }
);
Button.displayName = 'Button';

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: string;
}

/** Horizontal group of buttons. Replaces the previous library's ButtonGroup. */
const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(
  ({ className, gap, style, ...props }, ref) => (
    <div
      ref={ref}
      role="group"
      className={cn('inline-flex items-center gap-2', className)}
      style={gap ? { gap, ...style } : style}
      {...props}
    />
  )
);
ButtonGroup.displayName = 'ButtonGroup';

export { Button, ButtonGroup, buttonVariants };
