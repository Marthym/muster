import type { depot } from '@depot/core';
import { Hexagon } from 'lucide-react';

export function FactionLabel({ source }: { source: depot.Collection | depot.Roster }) {
  return (
    <span className="break-words font-heading text-[11px] leading-tight font-bold tracking-widest text-[var(--faction-accent)] uppercase">
      <Hexagon
        aria-hidden="true"
        className="mr-2 inline-block size-3.5 align-middle"
        strokeWidth={1.5}
      />
      {source.faction?.name || source.factionSlug || source.factionId}
    </span>
  );
}
