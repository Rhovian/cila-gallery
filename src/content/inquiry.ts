/** An email to Carolina about a work from Venezuela Impressions, or about the fundraiser. */
export function inquiry(title?: string): string {
  const subject = `Venezuela Impressions — ${title ?? 'Fundraising inquiry'}`;
  const interest = title
    ? `I am interested in “${title}”. Could you share its availability, price and shipping details? `
    : '';
  const body = `Hello Carolina,\n\n${interest}I would like to know more about how purchasing a work supports children in Venezuela.\n\nThank you.`;
  return `mailto:carolinalauver@me.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
