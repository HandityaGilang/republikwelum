// Registry of ad slots. The id is what placements and ad events refer to: append, never rename or reorder.
// name and place are what people read; note tells the seller what limits the slot (measured in the game).

export const SLOTS = [
  { id: 'billboard-1', kind: 'billboard', name: 'Baliho 1', place: 'Kuliner Kulon', note: '' },
  { id: 'billboard-2', kind: 'billboard', name: 'Baliho 2', place: 'Balai Kota', note: '' },
  { id: 'billboard-3', kind: 'billboard', name: 'Baliho 3', place: 'Kuliner Wetan', note: 'Tampak utuh dari sudut kamera awal, tetapi hampir seluruhnya bisa tertutup bangunan bila sudut kamera direndahkan.' },
  { id: 'billboard-4', kind: 'billboard', name: 'Baliho 4', place: 'Bioskop Welum', note: 'Dari sudut kamera awal, sekitar seperenam papan tertutup bangunan di sebelahnya.' },
  { id: 'radio-break', kind: 'radio', name: 'Radio', place: 'Jeda tiap tiga lagu', note: '' },
  { id: 'venue-es-teh', kind: 'venue', name: 'Kios Es Teh', place: 'Plaza Rasa', note: 'Papan kecil: baru dihitung sebagai Terlihat bila kamera cukup dekat.' },
  { id: 'venue-warteg', kind: 'venue', name: 'Warteg Karunia Baru', place: 'Dekat jembatan', note: 'Papan di atas kanopi ini tampak utuh dari sudut kamera awal dan mode Jalan. Baru dihitung sebagai Terlihat bila kamera cukup dekat, misalnya dalam mode Jalan, dan bisa tertutup apartemen di seberang jalan dari sudut rendah.' },
  { id: 'venue-kopi-lor', kind: 'venue', name: 'Kopi Lor', place: 'Simpang Tugu', note: 'Papan kecil: baru dihitung sebagai Terlihat bila kamera cukup dekat.' },
];

export function slotById(id) {
  return SLOTS.find((slot) => slot.id === id);
}
