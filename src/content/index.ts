import type { Collection } from '~/types';
import { resolveCatalogue } from './catalogue.ts';
import { roomOne } from './rooms.ts';
import { venezuelaImpressions } from './series/venezuela-impressions.ts';

// Register new collections and rooms here.
export const collections: Collection[] = [venezuelaImpressions];
export const rooms = resolveCatalogue(collections, [roomOne]);
