import { useEffect, useState } from 'react';

export default function useGitHub(load, key) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let mounted = true;
    setResult(null);
    load(key).then(value => { if (mounted) setResult(value); })
      .catch(() => { if (mounted) setResult({ stale: true }); });
    return () => { mounted = false; };
  }, [load, key]);
  return result;
}
