// Counterpart product art: a simple flat drawing per product shape on a tinted tile, standing in for photography.
import { html, raw } from '../../../assets/js/core/utils.js';

const SHAPES = {
  apron: '<path d="M38 22h24v10l12 6v38H26V38l12-6z" class="a"/><path d="M38 22c0-8 24-8 24 0" class="l"/><rect x="40" y="52" width="20" height="12" class="b"/>',
  mug: '<rect x="30" y="34" width="34" height="38" rx="4" class="a"/><path d="M64 42c12 0 12 22 0 22" class="l"/>',
  board: '<rect x="24" y="40" width="46" height="26" rx="6" class="a"/><rect x="70" y="49" width="14" height="8" rx="3" class="a"/>',
  throw: '<rect x="26" y="30" width="48" height="40" class="a"/><path d="M26 40h48M26 50h48M26 60h48" class="l"/><path d="M28 70v6M36 70v6M44 70v6M52 70v6M60 70v6M68 70v6" class="l"/>',
  candle: '<rect x="34" y="40" width="12" height="34" class="a"/><rect x="54" y="34" width="12" height="40" class="a"/><path d="M40 40v-6M60 34v-6" class="l"/>',
  napkin: '<path d="M28 34h44v36H28z" class="a"/><path d="M28 34l44 36" class="l"/>',
  vase: '<path d="M42 26h16v8c10 6 12 18 8 30-2 8-30 8-32 0-4-12-2-24 8-30z" class="a"/>',
  towel: '<rect x="32" y="24" width="36" height="52" class="a"/><path d="M32 34h36M32 66h36" class="b2"/>',
  spoon: '<ellipse cx="40" cy="34" rx="7" ry="10" class="a"/><path d="M40 44v32" class="l"/><ellipse cx="60" cy="34" rx="7" ry="10" class="a"/><path d="M60 44v32" class="l"/>',
  basket: '<path d="M26 44h48l-6 30H32z" class="a"/><path d="M34 44c0-16 32-16 32 0" class="l"/><path d="M30 54h40M31 64h38" class="l"/>',
  cushion: '<rect x="26" y="32" width="48" height="38" rx="8" class="a"/><path d="M50 32v38" class="l"/>',
  pillow: '<rect x="22" y="38" width="56" height="28" rx="10" class="a"/><rect x="26" y="30" width="48" height="24" rx="10" class="b"/>',
  slipper: '<path d="M26 60c0-14 20-18 30-12l18 6c6 2 6 12 0 14H30c-3 0-4-4-4-8z" class="a"/>',
  runner: '<rect x="20" y="42" width="60" height="18" class="a"/><path d="M20 47h60M20 55h60" class="l"/>',
  box: '<rect x="30" y="34" width="40" height="36" class="a"/><path d="M30 46h40" class="l"/>',
};

/** @param {{shape: string, name: string, category: string}} p */
export function productArt(p, size = 120) {
  return html`<svg class="cp-art" data-cat="${p.category}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="Drawing of the ${p.name.toLowerCase()}">
    <rect width="100" height="100" class="bg"/>${raw(SHAPES[p.shape] || SHAPES.box)}</svg>`;
}
