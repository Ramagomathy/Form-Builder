import * as React from 'react';

/**
 * A layout slot. Accepts a plain node, or a `{ component }` wrapper object —
 * the shape used by the component library this kit replaced.
 */
export type SlotContent =
  | React.ReactNode
  | { component?: React.ReactNode; [key: string]: unknown };

const isWrapper = (
  value: unknown
): value is { component?: React.ReactNode } =>
  typeof value === 'object' &&
  value !== null &&
  !React.isValidElement(value) &&
  !Array.isArray(value) &&
  'component' in value;

/** Unwrap a {@link SlotContent} into something React can render. */
export const renderSlot = (slot: SlotContent): React.ReactNode =>
  isWrapper(slot) ? slot.component : (slot as React.ReactNode);

/** True when a slot has nothing to render, so the container can be omitted. */
export const isSlotEmpty = (slot: SlotContent): boolean => {
  const resolved = renderSlot(slot);
  return resolved === null || resolved === undefined || resolved === false;
};
