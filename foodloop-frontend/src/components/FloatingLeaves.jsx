import React from 'react';
import { Leaf, Sprout } from 'lucide-react';

const LEAVES = [
  { top: '8%', left: '5%', size: 28, dur: '13s', delay: '0s', alt: false },
  { top: '22%', right: '7%', size: 34, dur: '16s', delay: '1.2s', alt: true },
  { top: '65%', left: '10%', size: 24, dur: '15s', delay: '2.1s', alt: true },
  { top: '76%', right: '14%', size: 30, dur: '14s', delay: '0.6s', alt: false },
  { top: '42%', left: '46%', size: 20, dur: '18s', delay: '3s', alt: false },
];

export default function FloatingLeaves() {
  return (
    <div className="floating-leaves" aria-hidden="true">
      {LEAVES.map((leaf, i) => {
        const Icon = leaf.alt ? Sprout : Leaf;
        return (
          <span
            key={i}
            className="floating-leaf"
            style={{
              top: leaf.top,
              left: leaf.left,
              right: leaf.right,
              '--dur': leaf.dur,
              '--delay': leaf.delay,
            }}
          >
            <Icon size={leaf.size} strokeWidth={1.6} />
          </span>
        );
      })}
    </div>
  );
}
