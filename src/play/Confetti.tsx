import { scatter } from './draw/ink';

const COLORS = ['#ef3b2d', '#ffd400', '#0553f5', '#c6ff3d', '#ff8a1f'];

export default function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 48 }, (_, i) => (
        <span
          key={i}
          className="confetti absolute top-0 h-4 w-2.5 border-[1.5px] border-ink"
          style={{
            left: `${scatter(i) * 100}%`,
            background: COLORS[i % COLORS.length],
            ['--delay' as string]: `${scatter(i + 60) * 1.2}s`,
            ['--turn' as string]: `${400 + scatter(i + 90) * 900}deg`,
          }}
        />
      ))}
    </div>
  );
}
