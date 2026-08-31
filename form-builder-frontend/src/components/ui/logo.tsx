import * as React from 'react';
import { cn } from '@/lib/utils';

export interface LogoProps extends React.SVGProps<SVGSVGElement> {
  /** Hide the wordmark and render the glyph only. */
  markOnly?: boolean;
}

/**
 * Product logo: a neutral document-and-cursor glyph plus a "Form Builder"
 * wordmark, drawn with the app's own `--primary` colour.
 */
const Logo = ({ markOnly = false, className, ...props }: LogoProps) => (
  <svg
    viewBox={markOnly ? '0 0 25 25' : '0 0 132 25'}
    width={markOnly ? 25 : 132}
    height={25}
    fill="none"
    role="img"
    aria-label="Form Builder"
    className={cn('shrink-0', className)}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Document outline */}
    <path
      d="M4.688 3.711a.196.196 0 0 0-.196.195v17.188c0 .108.088.195.196.195h8.984a.586.586 0 0 1 0 1.172H4.688a1.367 1.367 0 0 1-1.368-1.367V3.906A1.367 1.367 0 0 1 4.688 2.54h9.374c.156 0 .305.062.415.171l5.468 5.469a.586.586 0 0 1 .172.414v3.125a.586.586 0 0 1-1.172 0V8.836L13.82 3.711H4.688Z"
      fill="currentColor"
    />
    {/* Folded corner */}
    <path
      d="M14.063 2.54a.586.586 0 0 1 .585.585v4.883h4.883a.586.586 0 0 1 0 1.172h-5.468a.586.586 0 0 1-.586-.586V3.125a.586.586 0 0 1 .586-.586Z"
      fill="currentColor"
    />
    {/* Cursor arrow */}
    <path
      d="M14.39 15.171a.586.586 0 0 1 .625-.132l7.181 2.762a.586.586 0 0 1-.006 1.096l-2.969 1.106-1.105 2.969a.586.586 0 0 1-1.1.006l-2.762-7.181a.586.586 0 0 1 .137-.625Zm1.435 1.435 1.733 4.506.658-1.77a.586.586 0 0 1 .345-.344l1.77-.658-4.506-1.734Z"
      fill="currentColor"
    />
    {!markOnly && (
      <text
        x="30"
        y="17"
        fill="currentColor"
        fontFamily="var(--font-family, ui-sans-serif, system-ui, sans-serif)"
        fontSize="14"
        fontWeight="600"
        letterSpacing="-0.2"
      >
        Form Builder
      </text>
    )}
  </svg>
);

export { Logo };
