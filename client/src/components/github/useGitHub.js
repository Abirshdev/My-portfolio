import { useEffect, useState } from 'react';

export default function useGitHub(load, key) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let mounted = true;
    setResult(null);
    load(key).then(value => { if (mounted) setResult({ key, value }); })
      .catch(() => { if (mounted) setResult({ key, value: { stale: true } }); });
    return () => { mounted = false; };
  }, [load, key]);
  return result && result.key === key ? result.value : null;
}
