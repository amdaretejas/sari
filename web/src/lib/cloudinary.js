/**
 * Rewrites a Cloudinary delivery URL with transformations.
 * Any non-Cloudinary url is returned untouched, so seeded/demo images still work.
 */
export function cld(url, transform) {
  if (!url || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/${transform}/`);
}

// q_auto and f_auto cut file size a lot on slow phone connections.
export const thumb = url => cld(url, 'c_fill,g_auto,w_400,h_600,q_auto,f_auto');
export const card = url => cld(url, 'c_fill,g_auto,w_600,h_800,q_auto,f_auto');
export const full = url => cld(url, 'c_limit,w_1200,q_auto:good,f_auto');
export const zoom = url => cld(url, 'c_limit,w_2400,q_auto:best,f_auto');
export const tiny = url => cld(url, 'c_fill,w_24,h_32,q_auto:low,f_auto,e_blur:300');
export const poster = url => cld(url, 'c_limit,w_800,q_auto,f_jpg').replace(/\.(mp4|webm|mov)$/i, '.jpg');
export const videoSrc = url => cld(url, 'q_auto,f_auto,vc_auto,w_900');
