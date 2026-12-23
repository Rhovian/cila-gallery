import type { Collection } from '~/types';
import { resolveCatalogue } from './catalogue';
import { roomOne } from './rooms';
import { venezuelaImpressions } from './series/venezuela-impressions';

// Register new collections and rooms here.
export const collections: Collection[] = [venezuelaImpressions];
export const rooms = resolveCatalogue(collections, [roomOne]);
