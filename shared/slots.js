// Registry of ad slots. The id is what placements and ad events refer to: append, never rename or reorder.
// name and place are what people read; note tells the seller what limits the slot (measured in the game).

export const SLOTS = [
  { id: 'billboard-1', kind: 'billboard', name: 'Baliho 1', place: 'Kuliner Kulon', note: '' },
  { id: 'billboard-2', kind: 'billboard', name: 'Baliho 2', place: 'Balai Kota', note: '' },
  { id: 'billboard-3', kind: 'billboard', name: 'Baliho 3', place: 'Kuliner Wetan', note: 'Tampak utuh dari sudut kamera awal. Tertutup bangunan sampai separuhnya bila kamera dimiringkan rendah.' },
  { id: 'billboard-4', kind: 'billboard', name: 'Baliho 4', place: 'Bioskop Welum', note: 'Dari sudut kamera awal, sekitar seperenam papan tertutup bangunan di sebelahnya.' },
  { id: 'radio-break', kind: 'radio', name: 'Radio', place: 'Jeda tiap tiga lagu', note: '' },
  { id: 'venue-es-teh', kind: 'venue', name: 'Kios Es Teh', place: 'Plaza Rasa', note: 'Papan kecil: baru tercatat terlihat bila kamera cukup dekat.' },
  { id: 'venue-warteg', kind: 'venue', name: 'Warteg Karunia Baru', place: 'Dekat jembatan', note: 'Papan kecil di bawah kanopi: dari sudut kamera awal dan mode Jalan paling banyak sepertiganya tampak, jadi jarang tercatat terlihat.' },
  { id: 'venue-kopi-lor', kind: 'venue', name: 'Kopi Lor', place: 'Simpang Tugu', note: 'Papan kecil: baru tercatat terlihat bila kamera cukup dekat.' },
];

export function slotById(id) {
  return SLOTS.find((slot) => slot.id === id);
}
