import { useEffect, useState } from 'react';

export function useCountdown(targetTimestamp?: number, tickMs = 250): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!targetTimestamp) return;
    const handle = setInterval(() => setNow(Date.now()), tickMs);
    return () => clearInterval(handle);
  }, [targetTimestamp, tickMs]);
  if (!targetTimestamp) return 0;
  return Math.max(0, targetTimestamp - now);
}
