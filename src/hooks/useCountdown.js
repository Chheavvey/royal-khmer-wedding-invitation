import { useEffect, useState } from 'react';

function calculateTimeLeft(targetIso) {
  const targetMs = new Date(targetIso).getTime();
  const nowMs = Date.now();
  const diff = Math.max(0, targetMs - nowMs);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days,
    hours,
    minutes,
    seconds,
    isCompleted: diff === 0,
  };
}

export function useCountdown(targetIso) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetIso));

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(targetIso));
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetIso));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetIso]);

  return timeLeft;
}
