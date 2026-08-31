import * as React from 'react';
import { cn } from '@/lib/utils';
import { renderSlot, isSlotEmpty, type SlotContent } from './slot-content';

/** `title` accepts a node, or a `{ label, component }` pair. */
export type PageHeaderTitle =
  | React.ReactNode
  | { label?: React.ReactNode; component?: React.ReactNode; [key: string]: unknown };

const isTitleObject = (
  value: unknown
): value is { label?: React.ReactNode; component?: React.ReactNode } =>
  typeof value === 'object' &&
  value !== null &&
  !React.isValidElement(value) &&
  !Array.isArray(value) &&
  ('label' in value || 'component' in value);

export interface PageHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: PageHeaderTitle;
  subtitle?: React.ReactNode;
  /** A node, or a list of `{ label }` / `{ component }` action descriptors. */
  actions?: SlotContent | SlotContent[];
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
}

/** Page title bar. Replaces the previous library's PageHeader. */
const PageHeader = ({
  title, subtitle, actions, className, children, version: _version, ...rest
}: PageHeaderProps) => {
  const label = isTitleObject(title) ? title.label : title;
  const adornment = isTitleObject(title) ? title.component : undefined;
  const actionList = Array.isArray(actions) ? actions : actions != null ? [actions] : [];

  return (
    <div className={cn('flex items-start justify-between gap-4 px-6 py-4', className)} {...rest}>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="min-w-0">
          {label != null && (
            <h1 className="truncate text-lg font-semibold leading-tight text-foreground">{label}</h1>
          )}
          {subtitle != null && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {adornment != null && <div className="min-w-0 flex-1">{adornment}</div>}
        {children}
      </div>
      {actionList.length > 0 && (
        <div className="flex shrink-0 items-center gap-2">
          {actionList.map((action, index) => {
            const node =
              action && typeof action === 'object' && !React.isValidElement(action) && 'label' in action
                ? (action as { label?: React.ReactNode }).label
                : renderSlot(action);
            return <React.Fragment key={index}>{node}</React.Fragment>;
          })}
        </div>
      )}
    </div>
  );
};

export interface PageLayoutProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'content' | 'title'> {
  /** `edit` renders sidebars flush; `list`/`card` add page padding. */
  type?: 'edit' | 'list' | 'card' | 'default';
  header?: SlotContent;
  leftSidebar?: SlotContent;
  rightSidebar?: SlotContent;
  content?: SlotContent;
  footer?: SlotContent;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  noSideNav?: boolean;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
}

/**
 * Sidebar/content page shell. Drop-in replacement for the previous library's
 * PageLayout, including its `{ component: ... }` slot wrappers.
 */
const PageLayout = ({
  type = 'default', header, leftSidebar, rightSidebar, content, footer,
  className, children, noSideNav: _noSideNav, version: _version, ...rest
}: PageLayoutProps) => (
  <div className={cn('flex h-full min-h-0 w-full flex-col bg-background', className)} {...rest}>
    {!isSlotEmpty(header) && (
      <header className="shrink-0 border-b border-border bg-card">{renderSlot(header)}</header>
    )}
    <div className="flex min-h-0 flex-1 overflow-hidden">
      {!isSlotEmpty(leftSidebar) && (
        <aside className="flex min-h-0 shrink-0 flex-col overflow-y-auto border-r border-border bg-[var(--sidebar)]">
          {renderSlot(leftSidebar)}
        </aside>
      )}
      <main
        className={cn(
          'min-w-0 flex-1 overflow-y-auto',
          (type === 'list' || type === 'card') && 'p-6'
        )}
      >
        {isSlotEmpty(content) ? children : renderSlot(content)}
      </main>
      {!isSlotEmpty(rightSidebar) && (
        <aside className="flex min-h-0 shrink-0 flex-col overflow-y-auto border-l border-border bg-[var(--sidebar)]">
          {renderSlot(rightSidebar)}
        </aside>
      )}
    </div>
    {!isSlotEmpty(footer) && (
      <footer className="shrink-0 border-t border-border bg-card">{renderSlot(footer)}</footer>
    )}
  </div>
);

export { PageLayout, PageHeader };
