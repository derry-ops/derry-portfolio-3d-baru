'use client';

import { useEffect } from 'react';
import { installScrollMotion } from './scroll-motion-engine';

/** Adds no wrapper, so sticky headings and the 3D layout are unchanged. */
export function ScrollMotion() {
  useEffect(() => {
    const root = document.getElementById('site-content');
    if (!root) return;
    return installScrollMotion(root);
  }, []);
  return null;
}
