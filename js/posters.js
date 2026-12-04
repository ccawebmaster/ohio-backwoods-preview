/* Real location photography. See images/photo-sources.json for sources and licenses. */
const PHOTOS = {
  oldman: ['Old Man’s Cave stone bridge and gorge', 'oldman'],
  ash: ['Ash Cave and its waterfall in Hocking Hills', 'ash'],
  cedar: ['Cedar Falls edged with ice in Hocking Hills', 'cedar'],
  conkle: ['Gorge floor at Conkle’s Hollow', 'conkle'],
  stars: ['John Glenn Astronomy Park under the night sky', 'stars'],
  darby: ['Big Darby Creek near its meeting with Little Darby Creek', 'darby'],
  deer: ['Tick Ridge at Deer Creek State Park', 'deer'],
  hope: ['Lake Hope in Lake Hope State Park', 'hope'],
  mohican: ['Clear Fork Gorge in Mohican State Park', 'mohican'],
  brandy: ['Brandywine Falls in Cuyahoga Valley National Park', 'brandy'],
  towpath: ['Ohio and Erie Canal Towpath Trail near Peninsula', 'towpath'],
  grooves: ['Glacial Grooves on Kelleys Island', 'grooves'],
  magee: ['Birdwatchers on the Magee Marsh boardwalk', 'magee'],
  bryan: ['Little Miami River in Clifton Gorge beside John Bryan State Park', 'bryan'],
  littlemiami: ['Little Miami River at Nisbet Park in Loveland', 'littlemiami'],
  punder: ['Punderson Lake at Punderson State Park', 'punder'],
};
const NEARBY_PHOTOS = {
  g1: 'darby', g2: 'oldman', g3: 'ash', g4: 'towpath',
  g5: 'mohican', g6: 'grooves', g7: 'littlemiami',
};
const photoKey = p => NEARBY_PHOTOS[p.id] || p.id;
const photoInfo = p => PHOTOS[photoKey(p)];
const photoSrc = file => globalThis.INLINE_PHOTOS?.[file] || `images/places/${file}.jpg`;
const photo = (p, eager = false) => {
  const [alt, file] = photoInfo(p);
  const description = p.gear ? `Nearby place: ${alt}. Sample business listing.` : alt;
  return `<img src="${photoSrc(file)}" alt="${esc(description)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
};
const photoContext = p => p.id==='deer' ? '<span class="photo-context">Tick Ridge · Deer Creek State Park</span>' : p.gear ? `<span class="photo-context">Nearby: ${esc(by(photoKey(p)).n)}</span>` : '';
const pic = p => `<div class="art">${photo(p)}${photoContext(p)}</div>`;
