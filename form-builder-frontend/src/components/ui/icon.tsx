import * as React from 'react';
import {
  AlignLeft, AtSign, BarChart3, Calendar, CheckSquare, ChevronDown, Circle,
  Code2, Columns3, Copy, Eye, File, FileText, Folder, Hash, Heading,
  LayoutDashboard, Layers, Link2, List, Lock, Mail, MousePointerClick,
  Pencil, Phone, Plus, Search as SearchIcon, Send, Settings, Smartphone,
  Square, Trash2, Type, Upload, User, X, AlertTriangle, ToggleLeft,
  Archive, Download, Save, type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Name -> lucide component map. Keys cover the icon names used across the app
 * (including those carried over from the previous component library) so that
 * `<Icon icon="SingleLineText" />` style call sites keep working.
 */
const ICONS: Record<string, LucideIcon> = {
  // Navigation
  Dashboard: LayoutDashboard,
  Eye,
  CodeSecondary: Code2,
  Code: Code2,
  Stacks: Layers,
  Layers,
  Analytics: BarChart3,
  Setting: Settings,
  Settings,
  // Form field palette
  Title: Heading,
  Description: AlignLeft,
  SingleLineText: Type,
  MultiLineText: AlignLeft,
  CheckBox: CheckSquare,
  Boolean: ToggleLeft,
  List,
  Date: Calendar,
  Calendar,
  FormSubmit: MousePointerClick,
  Link: Link2,
  Email: Mail,
  Mail,
  Mobile: Smartphone,
  Phone,
  Number: Hash,
  ProtectPassword: Lock,
  Lock,
  Folder,
  Group: Columns3,
  Dropdown: ChevronDown,
  Radio: Circle,
  // Status / actions
  WarningTriangle: AlertTriangle,
  Docs: FileText,
  File,
  PublishIcon: Send,
  Publish: Send,
  Preview: Eye,
  Download,
  Save,
  Archive,
  Edit: Pencil,
  Delete: Trash2,
  Trash: Trash2,
  Copy,
  Add: Plus,
  Plus,
  Close: X,
  Cancel: X,
  Search: SearchIcon,
  User,
  Upload,
  AtSign,
};

const SIZES: Record<string, string> = {
  tiny: 'h-3 w-3',
  small: 'h-4 w-4',
  medium: 'h-5 w-5',
  large: 'h-6 w-6',
  original: 'h-5 w-5',
};

export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, 'ref'> {
  /** Icon name. Unknown names fall back to a neutral square. */
  icon?: string;
  size?: keyof typeof SIZES | string;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  version?: string;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  active?: boolean;
  /** @deprecated Legacy no-op kept so existing call sites compile. */
  hoverType?: string;
}

/** Icon renderer backed by lucide-react. */
const Icon = ({
  icon, size = 'medium', className,
  version: _version, active: _active, hoverType: _hoverType,
  ...props
}: IconProps) => {
  // Names were sometimes prefixed with a library version (e.g. "v2-Plus").
  const name = icon?.replace(/^v\d+-/, '');
  const Component = (name && ICONS[name]) || Square;
  const sizeClass = SIZES[size as keyof typeof SIZES] ?? 'h-5 w-5';
  return <Component aria-hidden className={cn(sizeClass, 'shrink-0', className)} {...props} />;
};

export { Icon, ICONS };
