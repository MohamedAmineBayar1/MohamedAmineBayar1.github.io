import { Pause, Play } from 'lucide-react';
import { LOOK } from './Hud';
import { placeById } from './places';
import { TOUR } from './tour';

interface Props {
  index: number;
  arrived: boolean;
  paused: boolean;
  onPause: () => void;
  onMore: () => void;
  onEnd: () => void;
}

/** Caption for the current tour stop. */
export default function TourCard({ index, arrived, paused, onPause, onMore, onEnd }: Props) {
  const stop = TOUR[index];
  const { icon: Icon, color } = LOOK[stop.id];
  return (
    <section aria-label="Tour" className="panel fixed inset-x-2 bottom-[6.9rem] z-20 mx-auto max-w-lg overflow-hidden sm:bottom-32">
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink px-4 py-1.5 font-semibold text-ink" style={{ background: color }}>
        <p className="flex items-center gap-2"><Icon className="h-5 w-5" aria-hidden /> {placeById(stop.id).name}</p>
        <p>{index + 1} of {TOUR.length}</p>
      </div>
      <div className="px-4 pb-3 pt-2.5">
        <div aria-live="polite" className="min-h-[4.6rem]">
          {arrived ? (
            <>
              <h2 className="text-xl leading-tight">{stop.title}</h2>
              <p className="mt-1 flex items-center gap-3">
                <span className="shrink-0 font-manga text-3xl leading-none text-cobalt">{stop.value}</span>
                <span className="leading-snug">{stop.label}</span>
              </p>
            </>
          ) : <p className="pt-1 text-lg">Walking there…</p>}
        </div>
        <div className="mt-2 flex gap-2.5">
          <button type="button" className="btn btn-icon bg-sheet text-words" onClick={onPause} aria-label={paused ? 'Continue the tour' : 'Pause the tour'} title={paused ? 'Continue' : 'Pause'}>
            {paused ? <Play className="h-5 w-5" aria-hidden /> : <Pause className="h-5 w-5" aria-hidden />}
          </button>
          <button type="button" className="btn bg-sticker text-ink" onClick={onMore}>Read more</button>
          <button type="button" className="btn ml-auto bg-sheet text-words" onClick={onEnd}>End tour</button>
        </div>
      </div>
    </section>
  );
}
