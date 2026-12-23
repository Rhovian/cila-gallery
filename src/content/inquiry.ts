import type { Collection } from '~/types';

export const EMAIL = 'carolinalauver@me.com';
export const PHONE = '(406) 812-0742';
export const INSTAGRAM = 'art.carolinamat';

/** An email to Carolina about a work, or about a fundraiser collection as a whole. */
export function inquiry({ title, fundraiser }: Collection, work?: string): string {
  const subject = `${title} — ${work ?? 'Fundraising inquiry'}`;
  const body = [
    'Hello Carolina,',
    [
      work && `I am interested in “${work}”. Could you share its availability, price and shipping details?`,
      fundraiser && 'I would like to know more about how purchasing a work supports children in Venezuela.'
    ].filter(Boolean).join(' '),
    'Thank you.'
  ].join('\n\n');
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
