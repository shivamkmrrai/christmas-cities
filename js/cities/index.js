/* CITIES: the dock. To add one: write its file, make its picture in minis/, then add a line here. short: the name under the picture on phones. needs: engine files only this city uses, so they can be downloaded early (optional). hidden: not in the dock, but it opens by its address, for example /#starter */
export const CITIES = [
  { id: 'paris', name: 'Paris', short: 'PAR', load: () => import('./paris.js') },
  { id: 'london', name: 'London', short: 'LDN', load: () => import('./london.js') },
  { id: 'new-york', name: 'New York', short: 'NYC', needs: ['stars', 'adverts'], load: () => import('./new-york.js') },
  { id: 'tokyo', name: 'Tokyo', short: 'TYO', needs: ['stars', 'adverts'], load: () => import('./tokyo.js') },
  { id: 'interlaken', name: 'Interlaken', short: 'INT', needs: ['alpine'], load: () => import('./interlaken.js') },
  { id: 'starter', name: 'Starter', short: 'NEW', hidden: true, load: () => import('./starter.js') }
];
