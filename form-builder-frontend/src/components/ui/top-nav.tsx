import * as React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Icon } from './icon';

/** Horizontal application bar. Replaces the previous library's TopNavBar. */
const TopNavBar = ({ className, children, ...rest }: React.HTMLAttributes<HTMLElement>) => (
  <nav className={cn('flex h-14 w-full items-center gap-1 px-4', className)} {...rest}>
    {children}
  </nav>
);

export interface NavbarItem {
  id: string;
  displayName: string;
  icon?: string;
  redirectUrl?: string;
  type?: 'REDIRECT' | 'ACTION' | string;
  action?: string;
}

export interface TopNavBarItemsProps extends React.HTMLAttributes<HTMLDivElement> {
  navbarItems: NavbarItem[];
  pathName?: string;
  onNavigate?: (url: string) => void;
  onAction?: (props: { action: string; displayName: string; icon: string; type: string }) => void;
  /** Max width available to the item strip, in pixels. */
  dynamicNavItemsWidth?: number;
}

/**
 * Renders the nav item strip. Items whose `type` is `REDIRECT` call
 * `onNavigate` with their `redirectUrl`; anything else calls `onAction`.
 */
const TopNavBarItems = ({
  navbarItems, pathName, onNavigate, onAction, dynamicNavItemsWidth, className, style, ...rest
}: TopNavBarItemsProps) => (
  <div
    className={cn('flex min-w-0 items-center gap-1 overflow-x-auto', className)}
    style={dynamicNavItemsWidth ? { maxWidth: `${dynamicNavItemsWidth}px`, ...style } : style}
    {...rest}
  >
    {navbarItems.map((item) => {
      const isActive = pathName === item.id || (item.redirectUrl && pathName === item.redirectUrl);
      return (
        <button
          key={item.id}
          type="button"
          aria-current={isActive ? 'page' : undefined}
          onClick={() => {
            if (item.type === 'REDIRECT' && item.redirectUrl) onNavigate?.(item.redirectUrl);
            else
              onAction?.({
                action: item.action ?? item.id,
                displayName: item.displayName,
                icon: item.icon ?? '',
                type: item.type ?? '',
              });
          }}
          className={cn(
            'inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
            isActive
              ? 'bg-accent text-accent-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          )}
        >
          {item.icon && <Icon icon={item.icon} size="small" />}
          <span className="whitespace-nowrap">{item.displayName}</span>
        </button>
      );
    })}
  </div>
);

export interface BreadcrumbItem {
  name: string;
  path?: string;
  icon?: { name?: string; size?: string; version?: string };
  action?: () => void | undefined;
  unLinkPresentItem?: boolean;
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  breadcrumbItems: BreadcrumbItem[];
  /** Truncate each crumb label to this many characters. */
  maxChar?: number;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  isResponsive?: string;
}

const truncate = (value: string, maxChar?: number) =>
  maxChar && value.length > maxChar ? `${value.slice(0, maxChar - 1)}…` : value;

/** Breadcrumb trail. Replaces the previous library's Breadcrumb. */
const Breadcrumb = ({
  breadcrumbItems, maxChar, className, version: _version, isResponsive: _isResponsive, ...rest
}: BreadcrumbProps) => (
  <nav aria-label="Breadcrumb" className={cn('flex items-center gap-1 px-4 py-2 text-sm', className)} {...rest}>
    {breadcrumbItems.map((item, index) => {
      const isLast = index === breadcrumbItems.length - 1;
      const interactive = !!item.action && !(isLast && item.unLinkPresentItem);
      return (
        <React.Fragment key={`${item.name}-${index}`}>
          {index > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />}
          <span className="inline-flex items-center gap-1.5">
            {item.icon?.name && <Icon icon={item.icon.name} size={item.icon.size ?? 'small'} className="text-muted-foreground" />}
            {interactive ? (
              <button
                type="button"
                onClick={() => item.action?.()}
                className="rounded text-muted-foreground transition-colors hover:text-foreground hover:underline"
                title={item.name}
              >
                {truncate(item.name, maxChar)}
              </button>
            ) : (
              <span
                className={cn(isLast ? 'font-medium text-foreground' : 'text-muted-foreground')}
                aria-current={isLast ? 'page' : undefined}
                title={item.name}
              >
                {truncate(item.name, maxChar)}
              </span>
            )}
          </span>
        </React.Fragment>
      );
    })}
  </nav>
);

export { TopNavBar, TopNavBarItems, Breadcrumb };
