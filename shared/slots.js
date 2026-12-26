// Registry of ad slots. The id is what placements and ad events refer to.

export const SLOTS = [
  { id: 'billboard-1', kind: 'billboard' },
  { id: 'billboard-2', kind: 'billboard' },
  { id: 'billboard-3', kind: 'billboard' },
  { id: 'billboard-4', kind: 'billboard' },
  { id: 'radio-break', kind: 'radio' },
];

export function slotById(id) {
  return SLOTS.find((slot) => slot.id === id);
}
