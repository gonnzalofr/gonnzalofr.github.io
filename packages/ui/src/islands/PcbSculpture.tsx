// The HiFi board as a floating drawing: 579 bodies, pulled apart by a slider, as wire, as a solid board, or as both
// with a section plane between them. An island: the server renders the matte-black still, which is all a reader without
// JavaScript needs, and the drawing and its geometry (pcb-sculpture-engine.ts, pcb-data.ts) are fetched only once the
// page hydrates it. The ambient motion can be paused, and never starts under prefers-reduced-motion or ?still.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Look, Mode, Sculpture } from './pcb-sculpture-engine.ts';

export interface PcbSculptureProps {
  /** the still render: what the server draws, and what stays if the drawing can't load */
  poster: { src: string; width: number; height: number; alt: string };
  /** how far the parts start off the board, 0 to 100 */
  explode?: number;
  mode?: Mode;
  /** set above the fold: the still render then loads at once */
  eager?: boolean;
  /** the canvas's accessible name once the drawing is live */
  label?: string;
  /** prefix of the ids, for a page with two of these */
  id?: string;
}

const modes: readonly Mode[] = ['wire', 'split', 'solid'];
/** Degrees an arrow key leans the board. */
const steps: Record<string, readonly [x: number, y: number]> = { ArrowLeft: [-3.5, 0], ArrowRight: [3.5, 0], ArrowUp: [0, 3.5], ArrowDown: [0, -3.5] };

export function PcbSculpture({
  poster, explode = 26, mode = 'split', eager = false, id = 'pcb',
  label = 'The HiFi player board drawn as 579 separate parts, lifted off a matte-black four-layer board. Drag it, or use the arrow keys, to tilt it.',
}: PcbSculptureProps) {
  const canvas = useRef<HTMLCanvasElement>(null), drawing = useRef<Sculpture | null>(null);
  const [look, setLook] = useState<Look>({ mode, explode: explode / 100 });
  const [status, setStatus] = useState<'still' | 'live' | 'failed'>('still');
  const [moves, setMoves] = useState(false);
  const [held, setHeld] = useState(false);
  const live = status === 'live';

  const first = useRef(look);
  useEffect(() => {
    let gone = false;
    // the slider as the browser left it (a restored form), as the page found it before it was hydrated
    const kept = canvas.current?.closest('.pcb')?.querySelector('input')?.value, from = { ...first.current, explode: kept ? Number(kept) / 100 : first.current.explode };
    setLook(from);
    Promise.all([import('./pcb-sculpture-engine.ts'), import('./pcb-data.ts')])
      .then(([{ sculpture }, { parts, RISE }]) => {
        if (gone || !canvas.current) return;
        const made = sculpture(canvas.current, { parts, rise: RISE }, from, () => setMoves(made!.moves));
        if (!made) return setStatus('failed');
        drawing.current = made;
        setMoves(made.moves);
        setStatus('live');
      })
      .catch(() => { if (!gone) setStatus('failed'); });
    return () => { gone = true; drawing.current?.destroy(); drawing.current = null; };
  }, []);

  useEffect(() => { drawing.current?.show(look); }, [look]);
  useEffect(() => { drawing.current?.hold(held); }, [held]);

  const keys = (e: KeyboardEvent) => {
    const step = steps[e.key];
    if (step) drawing.current?.lean(...step);
    else if (e.key === 'Home') drawing.current?.level();
    else return;
    e.preventDefault();
  };
  const percent = Math.round(look.explode * 100);
  return (
    <div className={live ? 'lab pcb is-live' : 'lab pcb'}>
      <div className="pcb__stage">
        <img className="pcb__poster" src={poster.src} width={poster.width} height={poster.height} loading={eager ? 'eager' : 'lazy'} decoding="async" alt={poster.alt} />
        <canvas className="pcb__canvas" ref={canvas} role="img" aria-label={label} tabIndex={live ? 0 : -1} hidden={!live} onKeyDown={keys} />
      </div>
      <fieldset className="lab__strip lab__ctl" disabled={!live}>
        <legend className="vh">The board drawing</legend>
        <span>{live ? '579 parts · drag to tilt' : status === 'failed' ? 'still render · the drawing could not be loaded' : 'still render · taking it apart needs JavaScript'}</span>
        <label className="lab__range">explode<input id={`${id}-explode`} type="range" min="0" max="100" value={percent} aria-valuetext={`${percent} percent`} onChange={(e) => { const v = Number(e.currentTarget.value) / 100; setLook((l) => ({ ...l, explode: v })); }} /><b className="pcb__percent">{percent}%</b></label>
        <span className="lab__seg" role="group" aria-label="Drawn as">
          {modes.map((m) => <button key={m} type="button" aria-pressed={look.mode === m} onClick={() => setLook((l) => ({ ...l, mode: m }))}>{m}</button>)}
        </span>
        <button className="lab__do" type="button" hidden={!moves} onClick={() => setHeld(!held)}>{held ? 'resume' : 'pause'}</button>
      </fieldset>
    </div>
  );
}
