/* CITIES: the dock. To add one: write its file, make its picture in minis/, then add a line here. short: the name under the picture on phones. hidden: not in the dock, but it opens by its address, for example /#starter */
export const CITIES = [
  { id: 'paris', name: 'Paris', short: 'PAR', load: () => import('./paris.js') },
  { id: 'london', name: 'London', short: 'LDN', load: () => import('./london.js') },
  { id: 'new-york', name: 'New York', short: 'NYC', load: () => import('./new-york.js') },
  { id: 'tokyo', name: 'Tokyo', short: 'TYO', load: () => import('./tokyo.js') },
  { id: 'interlaken', name: 'Interlaken', short: 'INT', load: () => import('./interlaken.js') },
  { id: 'starter', name: 'Starter', short: 'NEW', hidden: true, load: () => import('./starter.js') }
];
