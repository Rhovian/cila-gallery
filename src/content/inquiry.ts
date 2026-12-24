import type { Collection } from '~/types';

export const EMAIL = 'carolinalauver@me.com';
export const PHONE = '(406) 812-0742';
export const INSTAGRAM = 'art.carolinamat';

export function inquiry({ title }: Collection, work?: string): string {
  const subject = work ? `${title} — ${work}` : title;
  const body = [
    'Hello Carolina,',
    work
      ? `I am interested in “${work}”. Could you share its availability, price and shipping details?`
      : `Could you tell me which works from ${title} are available?`,
    'Thank you.'
  ].join('\n\n');
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
