import { useState, useEffect } from 'react';

export default function WikiImage({ wikiTitle, style, fallback }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!wikiTitle) { setError(true); return; }
    setSrc(null);
    setError(false);
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiTitle)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.thumbnail?.source) setSrc(data.thumbnail.source);
        else setError(true);
      })
      .catch(() => setError(true));
  }, [wikiTitle]);

  if (error) return fallback || null;
  if (!src) return <div style={{ ...style, background: '#f0f0f0', borderRadius: style?.borderRadius }} />;
  return <img src={src} style={{ ...style, objectFit: 'cover' }} alt={wikiTitle} onError={() => setError(true)} />;
}
