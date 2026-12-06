/**
 * Demo photography for the storefront. Every id here was checked to return a
 * real image. Both CDNs crop on request, so one id covers every size.
 * Swap these for real shop photographs when you have them: this is the only
 * file that needs to change.
 */
const pex = (id, w, h) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;
// q=55 with an explicit jpg: about 40% smaller than Unsplash's default for no
// visible loss at these sizes, which is a second saved on a 4G phone.
const uns = (id, w, h) =>
  `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&crop=entropy&q=55&fm=jpg`;

const img = (src, w, h) => (src.startsWith('photo-') ? uns(src, w, h) : pex(src, w, h));

export const HERO = {
  src: id => img('40290281', ...id),
  wide: img('40290281', 2000, 1000),
  mobile: img('40290281', 900, 900),
};

export const CATEGORY_IMAGES = {
  wedding: img('36880919', 600, 750),
  festive: img('19297604', 600, 750),
  daily: img('7176438', 600, 750),
  silk: img('photo-1641699862936-be9f49b1c38d', 600, 750),
};

export const FEATURE = {
  closeup: img('photo-1773847099342-33b0381cbe0d', 1200, 900),
  loom: img('photo-1786871204247-60f342ae81a8', 1200, 900),
  calm: img('11629757', 1400, 900),
};
