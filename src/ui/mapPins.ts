import type { Person } from '@/src/domain/types';

export type MapPin = Pick<Person, 'id' | 'name' | 'place' | 'lat' | 'lng'> & { self: boolean };
