import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'orbit-motion';
const REDUCE = '(prefers-reduced-motion: reduce)';

function saved(): boolean | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'on' ? true : v === 'off' ? false : null;
  } catch {
    return null;
  }
}

/** Whether things move: the system's setting, until the visitor flips the Motion switch themselves. */
export function useMotion() {
  const [chosen, setChosen] = useState(saved);
  const [system, setSystem] = useState(() => !matchMedia(REDUCE).matches);
  useEffect(() => {
    const mq = matchMedia(REDUCE);
    const onChange = () => setSystem(!mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const motion = chosen ?? system;
  const toggleMotion = useCallback(() => {
    setChosen(!motion);
    try {
      localStorage.setItem(STORAGE_KEY, motion ? 'off' : 'on');
    } catch {
      /* storage unavailable (private mode): the choice still applies for this visit */
    }
  }, [motion]);

  return { motion, toggleMotion };
}
