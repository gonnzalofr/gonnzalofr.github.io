// What a dual-polarity page opens with: its first act on obsidian, closed by the horizon. The page under it is white.
import type { ReactNode } from 'react';
import { openingGround } from '@portfolio/tokens';
import { HorizonBand, type HorizonSize } from './HorizonBand.tsx';

export function Opening({ size, children }: { size: Exclude<HorizonSize, 'foot'>; children: ReactNode }) {
  return (
    <header className={`opening opening--${size}`} data-ground={openingGround}>
      {children}
      <HorizonBand size={size} />
    </header>
  );
}
