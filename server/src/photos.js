/**
 * Demo photography. Every id below was checked to return a real image.
 * Both CDNs crop on request, so one id serves every size we need.
 * Pexels is preferred: roughly half the bytes of Unsplash at the same crop,
 * which matters on a 4G phone.
 *
 * Replace all of this the moment real shop photographs exist.
 */
const pex = (id, w, h) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;
// q=55 with an explicit jpg: about 40% smaller than Unsplash's default for no
// visible loss at these sizes, which is a second saved on a 4G phone.
const uns = (id, w, h) =>
  `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&crop=entropy&q=55&fm=jpg`;

export const portrait = (src, w = 900, h = 1125) =>
  (src.startsWith('photo-') ? uns(src, w, h) : pex(src, w, h));
export const wide = (src, w = 2000, h = 1000) =>
  (src.startsWith('photo-') ? uns(src, w, h) : pex(src, w, h));

// A woman wearing a saree, full or three-quarter length.
export const WORN = [
  '28943474', '27719401', '17113983', '11629757', '37054322', '30004204',
  '37054318', '38969253', '34368242', '14205210', '38246571', '33754389',
  '37880205', '7326221', '38344609', '19297604', '28428057', '29805056',
  '18534116', '36880919', '7176438', '28316406', '39857905', '40290281',
  'photo-1617627143750-d86bc21e42bb', 'photo-1612273882937-44c5313400e5',
  'photo-1727430228383-aa1fb59db8bf', 'photo-1769275061202-cf3ef67d7279',
  'photo-1679006831648-7c9ea12e5807', 'photo-1610030469983-98e550d6193c',
  'photo-1628477116196-48afe0d209e0', 'photo-1641699862936-be9f49b1c38d',
  'photo-1585531977323-8d57bac2121b', 'photo-1726600845193-fb25b7f4df52',
];

// Woven cloth, zari thread, embroidery, looms. Used for the close-up slots.
export const DETAIL = [
  'photo-1787220272461-2c53528c9349', 'photo-1773847099342-33b0381cbe0d',
  'photo-1787554497632-1727c23e58cb', 'photo-1781194519715-a1d72e169b35',
  'photo-1773847099204-238d283b2845', 'photo-1786871204247-60f342ae81a8',
  'photo-1779470703519-05af825e87cd', 'photo-1714245145426-c8565109aa34',
  'photo-1619239635762-8132f6dba51c',
];
