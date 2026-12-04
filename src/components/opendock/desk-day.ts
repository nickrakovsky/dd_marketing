// The eight tiles are cut from one DataDocks day view. The window stays on that
// calendar when the reader selects a load, including the two simultaneous visits.
// The November demonstration supplies the BOLs, dock assignments outside noon,
// and cargo units where the capture only shows a number. The noon PO shows 37
// bolts out of a mixed shipment of 66 pieces.
export interface DeskLoad {
  key: string;
  time: string;
  dock: number;
  company: string;
  status: string;
  cargo: string;
  amount: string;
  purchaseOrder: string;
  billOfLading: string;
  orderItem: string;
  orderQuantity: string;
  orderWeight: string;
  rescheduled?: boolean;
  crop: string;
  color: string;
}

export const deskLoads: DeskLoad[] = [
  {
    key: 'cardboard', time: '11 AM', dock: 1, company: 'ABC Shipments', status: 'Left',
    cargo: 'Cardboard', amount: '18,000 lb',
    purchaseOrder: 'PO133324', billOfLading: 'BL-72108', orderItem: 'Cardboard', orderQuantity: '18 bales', orderWeight: '18,000 lb',
    crop: '3 3 169 44', color: '#080863',
  },
  {
    key: 'bolts', time: 'Noon', dock: 1, company: 'ABC Shipments', status: 'Left',
    cargo: 'Bolts and chairs', amount: '66 pieces',
    purchaseOrder: 'PO133326', billOfLading: 'BL-72114', orderItem: 'Bolts', orderQuantity: '37 pieces', orderWeight: '510 lb',
    rescheduled: true, crop: '4 54 168 42', color: '#080863',
  },
  {
    key: 'acme', time: '1 PM', dock: 2, company: 'Acme Shipping', status: 'Completed',
    cargo: 'Cardboard', amount: '2,400 lb',
    purchaseOrder: 'PO133462', billOfLading: 'BL-72120', orderItem: 'Cardboard', orderQuantity: '6 bales', orderWeight: '2,400 lb',
    crop: '3 102 81 44', color: '#96b5ff',
  },
  {
    key: 'packaging', time: '1 PM', dock: 3, company: 'DataDocks', status: 'Started',
    cargo: 'Packaging', amount: '420 cartons',
    purchaseOrder: 'PO133463', billOfLading: 'BL-72123', orderItem: 'Packaging', orderQuantity: '420 cartons', orderWeight: '2,100 lb',
    crop: '90 102 82 44', color: '#fff3a7',
  },
  {
    key: 'desks', time: '2 PM', dock: 2, company: 'ABC Shipments', status: 'Arrived',
    cargo: 'Desks', amount: '32 desks',
    purchaseOrder: 'PO133325', billOfLading: 'BL-72129', orderItem: 'Desks', orderQuantity: '32 desks', orderWeight: '4,528 lb',
    crop: '3 153 169 44', color: '#a0ebfb',
  },
  {
    key: 'dry', time: '3 PM', dock: 3, company: 'Carryon', status: 'Arrived',
    cargo: 'Dry goods', amount: '15,000 lb',
    purchaseOrder: 'PO133332', billOfLading: 'BL-72131', orderItem: 'Dry goods', orderQuantity: '12 pallets', orderWeight: '15,000 lb',
    crop: '3 203 169 43', color: '#a0ebfb',
  },
  {
    key: 'board', time: '4 PM', dock: 1, company: 'AZALTD', status: 'Pending',
    cargo: 'Cardboard', amount: '98 lb',
    purchaseOrder: 'PO133416', billOfLading: 'BL-72146', orderItem: 'Cardboard', orderQuantity: '1 bale', orderWeight: '98 lb',
    crop: '3 253 169 43', color: '#cbdaf5',
  },
  {
    key: 'furniture', time: '5 PM', dock: 2, company: 'ABC Shipments', status: 'Booked',
    cargo: 'Desks', amount: '120 desks',
    purchaseOrder: 'PO133325', billOfLading: 'BL-72152', orderItem: 'Desks', orderQuantity: '120 desks', orderWeight: '18,000 lb',
    rescheduled: true, crop: '3 303 169 43', color: '#a2e8bb',
  },
];
