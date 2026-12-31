// Misprice Hunter — watchlist types + retail checkout-assist links.
// Retailers have no public price API, so retail watches produce direct
// search links (sorted cheapest / in-stock where the site supports it).
// No scraping, no queue/CAPTCHA bypass, no auto-purchase — Marcel taps
// through and checks out himself with his saved account info.

export type WatchSource = 'ebay' | 'retail' | 'both';

export interface Watch {
  id: string;
  keyword: string;
  maxPrice: number;
  source: WatchSource;
  exclude: string;
  paused: boolean;
  createdAt: string;
}

export interface RetailLink {
  store: string;
  url: string;
  note: string;
}

export function retailLinks(keyword: string, maxPrice?: number): RetailLink[] {
  const q = encodeURIComponent(keyword.trim());
  const max = maxPrice && maxPrice > 0 ? Math.floor(maxPrice) : null;
  return [
    {
      store: 'Walmart',
      url: `https://www.walmart.com/search?q=${q}&sort=price_low${max ? `&max_price=${max}` : ''}`,
      note: 'Sorted cheapest first',
    },
    {
      store: 'Target',
      url: `https://www.target.com/s?searchTerm=${q}&sortBy=PriceLow`,
      note: 'Sorted cheapest first',
    },
    {
      store: 'Best Buy',
      url: `https://www.bestbuy.com/site/searchpage.jsp?st=${q}&sp=%2Bcurrentprice%20skuidsaas`,
      note: 'Sorted cheapest first',
    },
    {
      store: 'GameStop',
      url: `https://www.gamestop.com/search/?q=${q}&sort=price-asc`,
      note: 'Sorted cheapest first',
    },
    {
      store: 'Pokémon Center',
      url: `https://www.pokemoncenter.com/search/${q}`,
      note: 'Restock watch',
    },
    {
      store: 'Amazon',
      url: `https://www.amazon.com/s?k=${q}&s=price-asc-rank${max ? `&high-price=${max}` : ''}`,
      note: 'Sorted cheapest first',
    },
  ];
}
