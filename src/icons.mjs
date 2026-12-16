const paths = {
  play: '<path d="M7 4.5v15L20 12Z" fill="currentColor" stroke="currentColor"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5 2 2 4-4"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  phone: '<path d="M21 16.3v2.8a2 2 0 0 1-2.2 2A18 18 0 0 1 3 5.2 2 2 0 0 1 5 3h2.8a2 2 0 0 1 2 1.7l.5 2.7a2 2 0 0 1-.6 2.1l-1.1 1.1a14 14 0 0 0 4.8 4.8l1.1-1.1a2 2 0 0 1 2.1-.6l2.7.5a2 2 0 0 1 1.7 2.1Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  sparkle: '<path d="M12 2c0 5.5 4.5 10 10 10-5.5 0-10 4.5-10 10 0-5.5-4.5-10-10-10 5.5 0 10-4.5 10-10ZM19 2v5m-2.5-2.5h5"/>',
  flower: '<path d="M12 8c-4-7-9 .8-4 4-7 4 .8 9 4 4 4 7 9-.8 4-4 7-4-.8-9-4-4Z"/><circle cx="12" cy="12" r="1.2"/>',
  heart: '<path d="M20.8 8.5c0 4.6-8.8 10-8.8 10s-8.8-5.4-8.8-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.8 1.5Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
};

export function icon(name, size = 22) {
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
}
