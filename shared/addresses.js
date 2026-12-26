// Every home address the game can allocate, for the browser and the Worker. The strings are saved
// data (welum.hunian.v1 and the homes table). Site names must match src/housing.js; the test checks.

const DISTRICTS = {
  'Kavling Wetan': ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'],
  'Griya Kulon': ['D1', 'D2', 'D3', 'D4'],
  'Griya Wetan': ['Kos Melati', 'Apartemen Surya'],
  'Taman Kali': ['Apartemen Aruna', 'Apartemen Nila', 'Kos Kenanga', 'Kos Anggrek'],
};

// A site with a kind (Kos, Apartemen) has ten numbered rooms per floor; a plot is one address.
export function addresses(site) {
  if (!site.kind) return [site.name];
  const floors = site.kind === 'Kos' ? 2 : 5;
  return Array.from({ length: floors * 10 }, (_, i) => site.name + ' · ' + (101 + 100 * Math.floor(i / 10) + (i % 10)));
}

const byAddress = new Map(Object.entries(DISTRICTS).flatMap(([district, names]) =>
  names.flatMap((name) => addresses({ name, kind: name.includes(' ') ? name.split(' ')[0] : undefined })
    .map((address) => [address, district]))));

export const ADDRESSES = [...byAddress.keys()];
export const isAddress = (address) => byAddress.has(address);
export const districtOf = (address) => byAddress.get(address) ?? null;
