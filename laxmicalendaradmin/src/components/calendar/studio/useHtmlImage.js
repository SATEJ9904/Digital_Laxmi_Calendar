import { useEffect, useState } from 'react';

// Minimal native-Image loader for Konva's <Image> node - avoids pulling in the
// separate `use-image` package for what's a ~10-line hook.
export default function useHtmlImage(url) {
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (!url) {
      setImage(null);
      return undefined;
    }
    const img = new window.Image();
    img.onload = () => setImage(img);
    img.src = url;
    return () => {
      img.onload = null;
    };
  }, [url]);

  return image;
}
