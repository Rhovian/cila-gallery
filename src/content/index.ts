import type { Collection } from '~/types';
import { resolveCatalogue } from './catalogue';
import { roomOne } from './rooms';
import { omanImpressions } from './series/oman-impressions';
import { pastWorks } from './series/past-works';
import { venezuelaImpressions } from './series/venezuela-impressions';

// Register new collections and rooms here.
export const collections: Collection[] = [venezuelaImpressions, omanImpressions, pastWorks];
export const rooms = resolveCatalogue(collections, [roomOne]);
