import { useCallback, useState } from 'react';

const STORAGE_KEY = 'orbit-motion';

function saved(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

/**
 * Whether things move. On for everyone at first, even when the system asks for less motion (the owner's
 * choice); the Motion switch turns it off, and that is remembered.
 */
export function useMotion() {
  const [motion, setMotion] = useState(saved);
  const toggleMotion = useCallback(() => {
    setMotion(!motion);
    try {
      localStorage.setItem(STORAGE_KEY, motion ? 'off' : 'on');
    } catch {
      /* storage unavailable (private mode): the choice still applies for this visit */
    }
  }, [motion]);

  return { motion, toggleMotion };
}
