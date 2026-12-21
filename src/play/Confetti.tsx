import { scatter } from './draw/ink';

const COLORS = ['#f8a6c2', '#ffd3e2', '#fff0f5', '#e2608f'];

/** A shower of cherry petals. */
export default function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 48 }, (_, i) => (
        <span
          key={i}
          className="confetti absolute top-0 h-3.5 w-4 rounded-[100%_0_100%_0] border border-[#c94a78]"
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
