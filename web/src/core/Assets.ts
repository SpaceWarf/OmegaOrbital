/**
 * Image asset loader with cache — analogue of Slick's Image loading.
 * Paths are relative to the web root (files live in `public/`).
 */
const cache = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<HTMLImageElement>>();

/** Load (or fetch from cache) an image. Resolves once decoded. */
export function loadImage(path: string): Promise<HTMLImageElement> {
  const cached = cache.get(path);
  if (cached) return Promise.resolve(cached);

  const inflight = pending.get(path);
  if (inflight) return inflight;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      cache.set(path, img);
      pending.delete(path);
      resolve(img);
    };
    img.onerror = () => {
      pending.delete(path);
      reject(new Error(`Failed to load image: ${path}`));
    };
    img.src = path;
  });

  pending.set(path, promise);
  return promise;
}

/** Load many images at once. */
export function loadImages(paths: string[]): Promise<HTMLImageElement[]> {
  return Promise.all(paths.map(loadImage));
}

/** Synchronous cache lookup — throws if the image was not preloaded. */
export function getImage(path: string): HTMLImageElement {
  const img = cache.get(path);
  if (!img) {
    throw new Error(`Image not preloaded: ${path}. Use loadImage() first.`);
  }
  return img;
}

/** Synchronous cache lookup — returns undefined if not (yet) loaded. */
export function tryGetImage(path: string): HTMLImageElement | undefined {
  return cache.get(path);
}
