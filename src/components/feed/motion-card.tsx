'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

export function MotionPitchCard({
  index = 0,
  children,
}: {
  index?: number;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();

  function updateSpotlight(
    el: HTMLElement,
    clientX: number,
    clientY: number
  ) {
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${clientY - rect.top}px`);
  }

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduced
          ? { duration: 0 }
          : {
              duration: 0.28,
              delay: Math.min(index * 0.04, 0.32),
              ease: 'easeOut',
            }
      }
      whileHover={reduced ? undefined : { y: -4, scale: 1.01 }}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      onPointerMove={(e) =>
        updateSpotlight(e.currentTarget, e.clientX, e.clientY)
      }
      onTouchStart={(e) => {
        const touch = e.touches[0];
        if (touch) updateSpotlight(e.currentTarget, touch.clientX, touch.clientY);
      }}
      className="bento-spotlight h-full rounded-xl"
      style={
        reduced
          ? undefined
          : { willChange: 'transform, opacity' }
      }
    >
      {children}
    </motion.div>
  );
}
