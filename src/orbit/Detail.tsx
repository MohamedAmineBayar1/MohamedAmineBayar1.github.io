import { useEffect, useMemo, useRef } from 'react';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { drawArt } from './art';
import { ITEMS } from './items';
import { track } from '../track';

interface Props {
  index: number;
  flat: boolean;
  onClose: () => void;
  onNext: (index: number) => void;
}

/** The text beside an opened card. The card itself is part of the scene. */
export default function Detail({ index, flat, onClose, onNext }: Props) {
  const item = ITEMS[index];
  const p = item.project;
  const next = (index + 1) % ITEMS.length;
  const panel = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const picture = useMemo(() => (flat ? drawArt(item.art, 0.6).toDataURL('image/webp', 0.9) : null), [flat, item.art]);

  useEffect(() => {
    panel.current?.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
    track(`project-${ITEMS[index].art}`, `Project opened: ${ITEMS[index].name}`);
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="detail" role="dialog" aria-modal="true" aria-labelledby="detail-title" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <button type="button" className="round close" onClick={onClose} aria-label="Close project">
        <X aria-hidden />
      </button>
      <div className="detail-scroll" ref={panel}>
        <article key={index}>
          {picture && <img className="detail-picture" src={picture} alt="" />}
          <p className="count">{index + 1} / {ITEMS.length} · {p.context} · {p.year}</p>
          <h2 id="detail-title" ref={title} tabIndex={-1}>{p.title}</h2>
          <p className="summary">{p.summary}</p>
          <dl className="figures">
            {p.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
          <ul className="points">
            {p.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
          <p className="stack"><b>Built with</b> {p.stack.join(', ')}</p>
          <div className="actions">
            {p.links?.map((l) => (
              <a key={l.href} className="pill-btn" href={l.href} target="_blank" rel="noreferrer">{l.label} <ArrowUpRight aria-hidden /></a>
            ))}
            <button type="button" className="next" onClick={() => onNext(next)}>
              Next: {ITEMS[next].name} <ArrowRight aria-hidden />
            </button>
          </div>
          <p className="note">The picture is an illustration, not a screenshot.</p>
        </article>
      </div>
    </div>
  );
}
