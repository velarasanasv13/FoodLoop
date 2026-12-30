import React from 'react';
import { Leaf } from 'lucide-react';

export default function FoodLoopLogo({ inverted = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 18 : 22;
  return (
    <span className="brand-logo" style={inverted ? { color: '#ffffff' } : undefined}>
      <span
        className="brand-logo-mark"
        style={
          size === 'sm'
            ? { width: 34, height: 34, borderRadius: 11 }
            : undefined
        }
      >
        <Leaf size={iconSize} strokeWidth={2.4} />
      </span>
      <span style={size === 'sm' ? { fontSize: '1.16rem' } : undefined}>
        Food<span className="accent" style={inverted ? { color: '#60a5fa' } : undefined}>Loop</span>
      </span>
    </span>
  );
}
