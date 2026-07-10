import { useEffect, useState } from 'react';
import calendarApi from '../api/calendarApi';

// Fetches an authenticated file via axiosClient (so a 401 TOKEN_EXPIRED transparently
// triggers the usual silent-refresh-and-retry) and exposes it as a blob object URL a
// plain <img src> or Konva Image can consume. Revokes the previous URL on change/unmount
// to avoid leaking memory across month switches.
export default function useAuthenticatedImage(relativePath) {
  const [objectUrl, setObjectUrl] = useState(null);

  useEffect(() => {
    if (!relativePath) {
      setObjectUrl(null);
      return undefined;
    }

    let cancelled = false;
    let createdUrl = null;

    calendarApi
      .getFileBlob(relativePath)
      .then(({ data }) => {
        if (cancelled) return;
        createdUrl = URL.createObjectURL(data);
        setObjectUrl(createdUrl);
      })
      .catch(() => {
        if (!cancelled) setObjectUrl(null);
      });

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [relativePath]);

  return objectUrl;
}
