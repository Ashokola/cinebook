import type { Theater } from '@/types';

export const theaters: Theater[] = [
  {
    id: 't-001',
    name: 'PVR ICON - BKC',
    location: 'Bandra Kurla Complex',
    city: 'Mumbai',
    amenities: ['IMAX', '4DX', 'Dolby Atmos', 'Recliner', 'Valet Parking'],
    rating: 4.7,
  },
  {
    id: 't-002',
    name: 'INOX Megaplex - Andheri',
    location: 'Andheri West',
    city: 'Mumbai',
    amenities: ['IMAX', 'Standard', 'Dolby Atmos', 'Recliner'],
    rating: 4.5,
  },
  {
    id: 't-003',
    name: 'Cinepolis Grand - Malad',
    location: 'Malad West',
    city: 'Mumbai',
    amenities: ['Dolby Atmos', '3D', 'Standard', 'Premium Lounge'],
    rating: 4.4,
  },
  {
    id: 't-004',
    name: 'PVR Juhu',
    location: 'Juhu',
    city: 'Mumbai',
    amenities: ['Standard', '3D', 'Recliner'],
    rating: 4.3,
  },
  {
    id: 't-005',
    name: 'MovieMax Borivali',
    location: 'Borivali East',
    city: 'Mumbai',
    amenities: ['Standard', '3D'],
    rating: 4.1,
  },
];

export const cities = [
  'Mumbai',
  'Delhi',
  'Bangalore',
  'Chennai',
  'Hyderabad',
  'Kolkata',
];
