import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DialogContent, DialogTitle, type DialogSize } from './dialog';

/* ------------------------------------------------------------------ *
 * Declarative modal sections
 * ------------------------------------------------------------------ */

export interface ModalHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  closeModal?: () => void;
  /** Test id applied to the close button. */
  closeIconTestId?: string;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
}

const ModalHeader = ({
  title, closeModal, className, children, closeIconTestId, version: _version, ...rest
}: ModalHeaderProps) => (
  <div
    className={cn('flex items-center justify-between gap-4 border-b border-border px-6 py-4', className)}
    {...rest}
  >
    {title != null ? <DialogTitle>{title}</DialogTitle> : <span />}
    {children}
    {closeModal && (
      <button
        type="button"
        aria-label="Close"
        data-testid={closeIconTestId}
        onClick={closeModal}
        className="rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring"
      >
        <X className="h-4 w-4" />
      </button>
    )}
  </div>
);

export interface ModalBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
}

const ModalBody = ({ className, version: _version, ...rest }: ModalBodyProps) => (
  <div className={cn('max-h-[70vh] overflow-y-auto px-6 py-5 text-sm', className)} {...rest} />
);

export interface ModalFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
}

const ModalFooter = ({ className, version: _version, ...rest }: ModalFooterProps) => (
  <div
    className={cn('flex items-center justify-end gap-3 border-t border-border px-6 py-4', className)}
    {...rest}
  />
);

/* ------------------------------------------------------------------ *
 * Imperative modal API
 * ------------------------------------------------------------------ */

export interface ModalComponentProps {
  closeModal: () => void;
  [key: string]: unknown;
}

/** Options accepted by {@link cbModal}. Mirrors the previous library's ModalProps. */
export interface ModalProps {
  size?: DialogSize;
  shouldCloseOnOverlayClick?: boolean;
  shouldCloseOnEscape?: boolean;
  hideCloseButton?: boolean;
  customClass?: string;
  onClose?: () => void;
  onOpen?: () => void;
  [key: string]: unknown;
}

export interface CbModalOptions {
  component: (props: ModalComponentProps) => React.ReactNode;
  modalProps?: ModalProps;
}

interface ImperativeModalProps extends CbModalOptions {
  onExited: () => void;
}

const ImperativeModal = ({ component, modalProps = {}, onExited }: ImperativeModalProps) => {
  const [open, setOpen] = React.useState(false);
  const {
    size = 'medium',
    shouldCloseOnOverlayClick = true,
    shouldCloseOnEscape = true,
    hideCloseButton = true,
    customClass,
    onClose,
    onOpen,
  } = modalProps;

  // Mount closed, then open on the next frame so the enter transition plays.
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  React.useEffect(() => {
    if (open) onOpen?.();
  }, [open, onOpen]);

  const closeModal = React.useCallback(() => setOpen(false), []);

  const handleOpenChange = (next: boolean) => {
    if (!next) closeModal();
  };

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={handleOpenChange}
      // Unmount the host container only once the close transition has finished.
      // Radix fires this after `open` flips to false and animations settle.
    >
      <DialogContent
        size={size}
        hideCloseButton={hideCloseButton}
        className={customClass}
        onInteractOutside={(event) => {
          if (!shouldCloseOnOverlayClick) event.preventDefault();
        }}
        onEscapeKeyDown={(event) => {
          if (!shouldCloseOnEscape) event.preventDefault();
        }}
        onAnimationEnd={() => {
          if (!open) {
            onClose?.();
            onExited();
          }
        }}
        aria-describedby={undefined}
      >
        {component({ closeModal })}
      </DialogContent>
    </DialogPrimitive.Root>
  );
};

/**
 * Opens a modal imperatively and returns a function that closes it.
 *
 * Drop-in replacement for the `cbModal` helper from the previous component
 * library: it renders `component` into a detached React root, passing a
 * `closeModal` callback, and tears the root down once the modal has closed.
 */
export function cbModal({ component, modalProps }: CbModalOptions): () => void {
  const container = document.createElement('div');
  container.setAttribute('data-modal-root', '');
  document.body.appendChild(container);

  const root: Root = createRoot(container);
  let disposed = false;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    // Defer so React is not unmounted from inside its own commit phase.
    setTimeout(() => {
      root.unmount();
      container.remove();
    }, 0);
  };

  root.render(<ImperativeModal component={component} modalProps={modalProps} onExited={dispose} />);

  return dispose;
}

export { ModalHeader, ModalBody, ModalFooter };
