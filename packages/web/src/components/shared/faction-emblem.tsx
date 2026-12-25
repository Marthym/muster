import { useState } from 'react';
import { Shield } from 'lucide-react';

const files: Record<string, string> = {
  AC: 'AC.svg',
  AE: 'AE.svg',
  AM: 'AM.svg',
  AS: 'AS.svg',
  AdM: 'AdM.svg',
  AoI: 'AoI.svg',
  CD: 'CD.svg',
  CSM: 'CSM.svg',
  DG: 'DG.svg',
  DRU: 'DRU.svg',
  EC: 'EC.svg',
  GC: 'GC.svg',
  GK: 'GK.svg',
  LoV: 'LoV.svg',
  NEC: 'NEC.svg',
  ORK: 'ORK.svg',
  QI: 'QI.svg',
  QT: 'QT.svg',
  SM: 'SM.svg',
  TAU: 'TAU.svg',
  TL: 'TL.svg',
  TS: 'TS.svg',
  TYR: 'TYR.svg',
  WE: 'WE.svg'
};

function EmblemImage({ url }: { url: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <img
        hidden
        alt=""
        src={url}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(false)}
      />
      {loaded ? (
        <span className="faction-emblem">
          <span className="faction-emblem-mask" style={{ maskImage: `url("${url}")` }} />
        </span>
      ) : (
        <Shield aria-hidden="true" className="size-full" />
      )}
    </>
  );
}

export function FactionEmblem({ factionId, className }: { factionId: string; className: string }) {
  const url = Object.hasOwn(files, factionId)
    ? `${import.meta.env.BASE_URL}faction-emblems/${files[factionId]}`
    : undefined;

  return (
    <span aria-hidden="true" className={className}>
      {url ? (
        <EmblemImage key={url} url={url} />
      ) : (
        <Shield aria-hidden="true" className="size-full" />
      )}
    </span>
  );
}
