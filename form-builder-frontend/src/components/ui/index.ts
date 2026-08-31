/**
 * Local UI kit: shadcn/ui components built on Radix primitives.
 *
 * Several components intentionally accept legacy props (`buttonType`,
 * `version`, `icon` as a string name) so that call sites migrated from the
 * previous component library compile unchanged. New code should prefer the
 * idiomatic shadcn API (`variant`, `size`, lucide icon components).
 */

export { Button, ButtonGroup, buttonVariants, type ButtonProps, type ButtonGroupProps } from './button';
export { Input, TextInput, type TextInputProps } from './input';
export { Textarea, type TextareaProps } from './textarea';
export { Label, FieldLabel, labelVariants, type FieldLabelProps } from './label';
export { RadioGroup, RadioGroupItem, Radio, type RadioProps } from './radio-group';
export {
  Dialog, DialogTrigger, DialogPortal, DialogClose, DialogOverlay,
  DialogContent, DialogTitle, DialogDescription, DIALOG_SIZES, type DialogSize,
} from './dialog';
export {
  cbModal, ModalHeader, ModalBody, ModalFooter,
  type ModalComponentProps, type ModalProps, type CbModalOptions,
  type ModalHeaderProps, type ModalBodyProps, type ModalFooterProps,
} from './modal';
export { Icon, ICONS, type IconProps } from './icon';
export {
  PageLayout, PageHeader,
  type PageLayoutProps, type PageHeaderProps, type PageHeaderTitle,
} from './page-layout';
export { renderSlot, isSlotEmpty, type SlotContent } from './slot-content';
export { Search, type SearchProps } from './search';
export {
  TopNavBar, TopNavBarItems, Breadcrumb,
  type NavbarItem, type TopNavBarItemsProps, type BreadcrumbItem, type BreadcrumbProps,
} from './top-nav';
export { Tabs, TabsList, TabsTrigger, TabsContent } from './tabs';
export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectItem } from './select';
export { Logo, type LogoProps } from './logo';
