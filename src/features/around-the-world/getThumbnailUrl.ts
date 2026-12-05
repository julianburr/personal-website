export function getThumbnailUrl(image: string, size: number): string {
  const url = new URL(image);
  const slash = url.pathname.lastIndexOf('/');
  url.pathname = `${url.pathname.slice(0, slash + 1)}_thumb-${size}x${size}/${url.pathname.slice(slash + 1)}`;
  return url.toString();
}
