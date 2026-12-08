import { useEffect, useState } from 'react';
import { loadOrbitData } from './orbit.js';

export function useOrbitData(path) {
  const [result, setResult] = useState({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!path) return undefined;
    let active = true;
    loadOrbitData(path).then(data => {
      if (active) setResult({ path, attempt, data });
    }, error => {
      if (active) setResult({ path, attempt, error });
    });
    return () => { active = false; };
  }, [path, attempt]);
  return {
    ...(result.path === path && result.attempt === attempt ? result : {}),
    retry: () => setAttempt(value => value + 1)
  };
}
