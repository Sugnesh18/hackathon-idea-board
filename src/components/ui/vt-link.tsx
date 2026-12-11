'use client';

import Link, { type LinkProps } from 'next/link';
import { useRouter } from 'next/navigation';
import type { AnchorHTMLAttributes, ReactNode } from 'react';

export function startViewTransitionNavigate(navigate: () => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => void;
  };
  if (!reduced && typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(() => {
      navigate();
    });
  } else {
    navigate();
  }
}

export function VtLink({
  href,
  children,
  onClick,
  ...props
}: LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    children: ReactNode;
  }) {
  const router = useRouter();

  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (
          e.defaultPrevented ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          e.button !== 0
        ) {
          return;
        }
        e.preventDefault();
        const url = typeof href === 'string' ? href : href.pathname ?? '/';
        startViewTransitionNavigate(() => router.push(url));
      }}
      {...props}
    >
      {children}
    </Link>
  );
}
