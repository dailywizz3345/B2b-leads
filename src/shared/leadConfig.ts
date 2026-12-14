export type PlatformId = 'linkedin' | 'facebook' | 'instagram' | 'x';
export type EmailProvider = 'Gmail' | 'Hotmail' | 'Yahoo' | 'Outlook';
export type MxStatus = 'Valid MX' | 'No MX' | 'Checking';
export type TargetCount = 1000 | 2000;

export type RegionId =
  | 'all'
  | 'north-america'
  | 'latin-america'
  | 'europe'
  | 'africa'
  | 'middle-east'
  | 'asia-pacific';

export interface CountryConfig {
  name: string;
  code: string;
  regionalDomains: string[];
  majorCities: string[];
}

export interface RegionConfig {
  id: RegionId;
  label: string;
  countries: CountryConfig[];
  defaultRegionalDomains: string[];
}

export interface SearchParams {
  name: string;
  position: string;
  place: string;
  region: RegionId;
  country: string; // 'all' or country name
  platforms: PlatformId[];
  targetCount: TargetCount;
  personalOnly: boolean;
}

export interface LeadRecord {
  id: string;
  name: string;
  snippet: string;
  email: string;
  domain: string;
  provider: EmailProvider;
  platform: PlatformId;
  platformLabel: string;
  place: string;
  country: string;
  region: string;
  sourceUrl: string;
  mxStatus: MxStatus;
  mxHost?: string;
}

export interface PlatformMeta {
  id: PlatformId;
  label: string;
  primarySite: string;
  allSites: string[];
  domainClauseHint: string;
}

export const PLATFORMS: PlatformMeta[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    primarySite: 'site:linkedin.com/in',
    allSites: ['site:linkedin.com/in', 'site:linkedin.com/company'],
    domainClauseHint: 'site:linkedin.com/in & /company',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    primarySite: 'site:facebook.com',
    allSites: ['site:facebook.com'],
    domainClauseHint: 'site:facebook.com',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    primarySite: 'site:instagram.com',
    allSites: ['site:instagram.com'],
    domainClauseHint: 'site:instagram.com',
  },
  {
    id: 'x',
    label: 'X.com',
    primarySite: 'site:x.com',
    allSites: ['site:x.com', 'site:twitter.com'],
    domainClauseHint: 'site:x.com & site:twitter.com',
  },
];

export const REGIONS: RegionConfig[] = [
  {
    id: 'all',
    label: 'All Global Regions',
    defaultRegionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'],
    countries: [],
  },
  {
    id: 'north-america',
    label: 'North America',
    defaultRegionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'yahoo.ca', 'hotmail.ca'],
    countries: [
      {
        name: 'United States',
        code: 'US',
        regionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'ymail.com'],
        majorCities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami', 'Austin', 'San Francisco', 'Atlanta'],
      },
      {
        name: 'Canada',
        code: 'CA',
        regionalDomains: ['gmail.com', 'yahoo.ca', 'hotmail.ca', 'outlook.com', 'yahoo.com', 'hotmail.com', 'live.ca'],
        majorCities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa'],
      },
      {
        name: 'Mexico',
        code: 'MX',
        regionalDomains: ['gmail.com', 'yahoo.com.mx', 'hotmail.com', 'outlook.com', 'live.com.mx', 'hotmail.es'],
        majorCities: ['Mexico City', 'Monterrey', 'Guadalajara', 'Cancun'],
      },
    ],
  },
  {
    id: 'latin-america',
    label: 'South / Latin America',
    defaultRegionalDomains: ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com.br', 'yahoo.es', 'outlook.com.br'],
    countries: [
      {
        name: 'Brazil',
        code: 'BR',
        regionalDomains: ['gmail.com', 'hotmail.com', 'outlook.com.br', 'yahoo.com.br', 'outlook.com', 'yahoo.com'],
        majorCities: ['Sao Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Curitiba', 'Brasilia'],
      },
      {
        name: 'Argentina',
        code: 'AR',
        regionalDomains: ['gmail.com', 'hotmail.com', 'yahoo.com.ar', 'outlook.com.ar', 'live.com.ar', 'outlook.com'],
        majorCities: ['Buenos Aires', 'Cordoba', 'Rosario', 'Mendoza'],
      },
      {
        name: 'Colombia',
        code: 'CO',
        regionalDomains: ['gmail.com', 'hotmail.com', 'yahoo.es', 'outlook.co', 'outlook.com', 'yahoo.com'],
        majorCities: ['Bogota', 'Medellin', 'Cali', 'Barranquilla'],
      },
      {
        name: 'Chile',
        code: 'CL',
        regionalDomains: ['gmail.com', 'hotmail.com', 'yahoo.cl', 'outlook.cl', 'outlook.com'],
        majorCities: ['Santiago', 'Valparaiso', 'Concepcion'],
      },
      {
        name: 'Peru',
        code: 'PE',
        regionalDomains: ['gmail.com', 'hotmail.com', 'yahoo.es', 'outlook.com.pe', 'outlook.com'],
        majorCities: ['Lima', 'Arequipa', 'Trujillo'],
      },
    ],
  },
  {
    id: 'europe',
    label: 'Europe',
    defaultRegionalDomains: ['gmail.com', 'yahoo.co.uk', 'hotmail.co.uk', 'outlook.co.uk', 'hotmail.fr', 'yahoo.de', 'outlook.com'],
    countries: [
      {
        name: 'United Kingdom',
        code: 'GB',
        regionalDomains: ['gmail.com', 'yahoo.co.uk', 'hotmail.co.uk', 'outlook.co.uk', 'hotmail.com', 'yahoo.com', 'outlook.com'],
        majorCities: ['London', 'Manchester', 'Birmingham', 'Leeds', 'Edinburgh', 'Bristol'],
      },
      {
        name: 'France',
        code: 'FR',
        regionalDomains: ['gmail.com', 'yahoo.fr', 'hotmail.fr', 'outlook.fr', 'live.fr', 'hotmail.com', 'outlook.com'],
        majorCities: ['Paris', 'Lyon', 'Marseille', 'Bordeaux', 'Toulouse'],
      },
      {
        name: 'Germany',
        code: 'DE',
        regionalDomains: ['gmail.com', 'googlemail.com', 'yahoo.de', 'hotmail.de', 'outlook.de', 'live.de', 'outlook.com'],
        majorCities: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne'],
      },
      {
        name: 'Spain',
        code: 'ES',
        regionalDomains: ['gmail.com', 'hotmail.es', 'yahoo.es', 'outlook.es', 'hotmail.com', 'outlook.com'],
        majorCities: ['Madrid', 'Barcelona', 'Valencia', 'Seville'],
      },
      {
        name: 'Italy',
        code: 'IT',
        regionalDomains: ['gmail.com', 'yahoo.it', 'hotmail.it', 'outlook.it', 'live.it', 'hotmail.com'],
        majorCities: ['Milan', 'Rome', 'Turin', 'Florence', 'Naples'],
      },
      {
        name: 'Netherlands',
        code: 'NL',
        regionalDomains: ['gmail.com', 'hotmail.nl', 'live.nl', 'outlook.nl', 'hotmail.com', 'outlook.com'],
        majorCities: ['Amsterdam', 'Rotterdam', 'Utrecht', 'Eindhoven'],
      },
      {
        name: 'Ireland',
        code: 'IE',
        regionalDomains: ['gmail.com', 'yahoo.ie', 'hotmail.com', 'outlook.com', 'yahoo.co.uk'],
        majorCities: ['Dublin', 'Cork', 'Galway'],
      },
    ],
  },
  {
    id: 'africa',
    label: 'Africa',
    defaultRegionalDomains: ['gmail.com', 'yahoo.com', 'yahoo.com.ng', 'yahoo.co.za', 'hotmail.com', 'outlook.com'],
    countries: [
      {
        name: 'Nigeria',
        code: 'NG',
        regionalDomains: ['gmail.com', 'yahoo.com.ng', 'yahoo.com', 'hotmail.com', 'outlook.com'],
        majorCities: ['Lagos', 'Abuja', 'Aba', 'Port Harcourt', 'Ibadan', 'Kano'],
      },
      {
        name: 'South Africa',
        code: 'ZA',
        regionalDomains: ['gmail.com', 'yahoo.co.za', 'hotmail.co.za', 'outlook.co.za', 'live.co.za', 'yahoo.com', 'hotmail.com'],
        majorCities: ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria'],
      },
      {
        name: 'Kenya',
        code: 'KE',
        regionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'],
        majorCities: ['Nairobi', 'Mombasa', 'Kisumu'],
      },
      {
        name: 'Ghana',
        code: 'GH',
        regionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'],
        majorCities: ['Accra', 'Kumasi', 'Takoradi'],
      },
      {
        name: 'Egypt',
        code: 'EG',
        regionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'],
        majorCities: ['Cairo', 'Alexandria', 'Giza'],
      },
    ],
  },
  {
    id: 'middle-east',
    label: 'Middle East',
    defaultRegionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'outlook.ae', 'outlook.sa'],
    countries: [
      {
        name: 'United Arab Emirates',
        code: 'AE',
        regionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'outlook.ae'],
        majorCities: ['Dubai', 'Abu Dhabi', 'Sharjah'],
      },
      {
        name: 'Saudi Arabia',
        code: 'SA',
        regionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'outlook.sa'],
        majorCities: ['Riyadh', 'Jeddah', 'Dammam'],
      },
      {
        name: 'Israel',
        code: 'IL',
        regionalDomains: ['gmail.com', 'yahoo.com', 'hotmail.co.il', 'outlook.co.il', 'hotmail.com', 'outlook.com'],
        majorCities: ['Tel Aviv', 'Jerusalem', 'Haifa'],
      },
      {
        name: 'Turkey',
        code: 'TR',
        regionalDomains: ['gmail.com', 'yahoo.com.tr', 'hotmail.com.tr', 'outlook.com.tr', 'hotmail.com'],
        majorCities: ['Istanbul', 'Ankara', 'Izmir'],
      },
    ],
  },
  {
    id: 'asia-pacific',
    label: 'Asia-Pacific',
    defaultRegionalDomains: ['gmail.com', 'yahoo.co.in', 'yahoo.com.au', 'yahoo.com.sg', 'hotmail.com', 'outlook.com'],
    countries: [
      {
        name: 'India',
        code: 'IN',
        regionalDomains: ['gmail.com', 'yahoo.co.in', 'yahoo.in', 'hotmail.co.in', 'outlook.in', 'yahoo.com', 'hotmail.com'],
        majorCities: ['Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad', 'Chennai', 'Pune'],
      },
      {
        name: 'Australia',
        code: 'AU',
        regionalDomains: ['gmail.com', 'yahoo.com.au', 'hotmail.com.au', 'outlook.com.au', 'live.com.au', 'hotmail.com', 'outlook.com'],
        majorCities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'],
      },
      {
        name: 'Singapore',
        code: 'SG',
        regionalDomains: ['gmail.com', 'yahoo.com.sg', 'hotmail.sg', 'outlook.sg', 'yahoo.com', 'hotmail.com', 'outlook.com'],
        majorCities: ['Singapore'],
      },
      {
        name: 'Philippines',
        code: 'PH',
        regionalDomains: ['gmail.com', 'yahoo.com.ph', 'hotmail.ph', 'outlook.ph', 'yahoo.com', 'hotmail.com'],
        majorCities: ['Manila', 'Cebu', 'Davao'],
      },
      {
        name: 'Japan',
        code: 'JP',
        regionalDomains: ['gmail.com', 'yahoo.co.jp', 'hotmail.co.jp', 'outlook.jp', 'live.jp'],
        majorCities: ['Tokyo', 'Osaka', 'Yokohama'],
      },
      {
        name: 'Indonesia',
        code: 'ID',
        regionalDomains: ['gmail.com', 'yahoo.co.id', 'hotmail.co.id', 'outlook.co.id', 'yahoo.com'],
        majorCities: ['Jakarta', 'Surabaya', 'Bandung', 'Bali'],
      },
    ],
  },
];

// Strict consumer provider whitelist (global + regional variants)
const GMAIL_DOMAINS = new Set(['gmail.com', 'googlemail.com']);

const HOTMAIL_DOMAINS = new Set([
  'hotmail.com',
  'hotmail.co.uk',
  'hotmail.fr',
  'hotmail.de',
  'hotmail.es',
  'hotmail.it',
  'hotmail.ca',
  'hotmail.com.au',
  'hotmail.com.br',
  'hotmail.com.ar',
  'hotmail.co.in',
  'hotmail.co.jp',
  'hotmail.nl',
  'hotmail.sg',
  'hotmail.ph',
  'hotmail.co.za',
  'hotmail.co.id',
  'hotmail.co.nz',
  'hotmail.co.il',
  'hotmail.com.tr',
  'hotmail.be',
  'hotmail.se',
  'hotmail.no',
  'hotmail.dk',
  'hotmail.fi',
  'hotmail.ch',
  'hotmail.at',
  'hotmail.pt',
  'hotmail.gr',
  'hotmail.hu',
  'hotmail.cz',
  'hotmail.sk',
  'hotmail.cl',
  'hotmail.pe',
  'hotmail.mx',
  'hotmail.com.mx',
  'hotmail.co.th',
  'hotmail.com.hk',
  'hotmail.com.tw',
  'hotmail.my',
  'hotmail.com.vn',
  'hotmail.rs',
  'hotmail.ro',
  'hotmail.pl',
]);

const YAHOO_DOMAINS = new Set([
  'yahoo.com',
  'ymail.com',
  'rocketmail.com',
  'yahoo.co.uk',
  'yahoo.com.ng',
  'yahoo.fr',
  'yahoo.de',
  'yahoo.es',
  'yahoo.it',
  'yahoo.ca',
  'yahoo.com.au',
  'yahoo.com.br',
  'yahoo.com.ar',
  'yahoo.co.in',
  'yahoo.in',
  'yahoo.co.jp',
  'yahoo.com.mx',
  'yahoo.com.sg',
  'yahoo.com.ph',
  'yahoo.co.za',
  'yahoo.co.id',
  'yahoo.co.nz',
  'yahoo.cl',
  'yahoo.pl',
  'yahoo.com.tr',
  'yahoo.ie',
  'yahoo.se',
  'yahoo.no',
  'yahoo.dk',
  'yahoo.fi',
  'yahoo.nl',
  'yahoo.be',
  'yahoo.ch',
  'yahoo.at',
  'yahoo.pt',
  'yahoo.gr',
  'yahoo.com.hk',
  'yahoo.com.tw',
  'yahoo.co.kr',
  'yahoo.com.my',
  'yahoo.co.th',
  'yahoo.com.vn',
  'yahoo.com.co',
  'yahoo.com.pe',
  'yahoo.com.ve',
  'yahoo.ro',
  'yahoo.hu',
  'yahoo.cz',
]);

const OUTLOOK_DOMAINS = new Set([
  'outlook.com',
  'live.com',
  'msn.com',
  'outlook.co.uk',
  'outlook.fr',
  'outlook.de',
  'outlook.es',
  'outlook.it',
  'outlook.ca',
  'outlook.com.au',
  'outlook.com.br',
  'outlook.com.ar',
  'outlook.in',
  'outlook.jp',
  'outlook.sg',
  'outlook.ph',
  'outlook.co.za',
  'outlook.co.id',
  'outlook.co.nz',
  'outlook.co.il',
  'outlook.com.tr',
  'outlook.sa',
  'outlook.ae',
  'outlook.nl',
  'outlook.be',
  'outlook.cl',
  'outlook.co',
  'outlook.com.pe',
  'outlook.pl',
  'outlook.dk',
  'outlook.se',
  'outlook.pt',
  'outlook.hu',
  'outlook.cz',
  'outlook.ie',
  'outlook.at',
  'outlook.ch',
  'outlook.kr',
  'outlook.my',
  'outlook.co.th',
  'outlook.com.vn',
  'live.co.uk',
  'live.fr',
  'live.de',
  'live.it',
  'live.ca',
  'live.nl',
  'live.com.au',
  'live.com.mx',
  'live.com.ar',
  'live.co.za',
  'live.in',
  'live.jp',
  'live.se',
  'live.no',
  'live.dk',
  'live.be',
  'live.at',
  'live.ie',
  'live.hk',
  'live.cn',
  'live.ru',
]);

const BLOCKED_ROLE_PREFIXES = new Set([
  'noreply',
  'no-reply',
  'no_reply',
  'donotreply',
  'do-not-reply',
  'do_not_reply',
  'mailer-daemon',
  'mailerdaemon',
  'postmaster',
  'abuse',
  'webmaster',
  'hostmaster',
  'unsubscribe',
  'bounce',
  'bounces',
  'notifications',
  'notification',
  'automated',
  'autoresponder',
  'daemon',
  'root',
  'devnull',
  'null',
  'nobody',
  'placeholder',
  'example',
  'yourname',
  'youremail',
]);

const PLACEHOLDER_LOCAL_EXACT = new Set([
  'name',
  'email',
  'user',
  'username',
  'someone',
  'test',
  'demo',
  'sample',
  'john.doe',
  'janedoe',
  'johndoe',
  'jane.doe',
  'xyz',
  'abc',
  '123',
]);

export function getProviderFromDomain(domainRaw: string): EmailProvider | null {
  const domain = domainRaw.trim().toLowerCase();
  if (GMAIL_DOMAINS.has(domain)) return 'Gmail';
  if (HOTMAIL_DOMAINS.has(domain)) return 'Hotmail';
  if (YAHOO_DOMAINS.has(domain)) return 'Yahoo';
  if (OUTLOOK_DOMAINS.has(domain)) return 'Outlook';
  return null;
}

export function isHumanStyleLocalPart(localPartRaw: string): boolean {
  const local = localPartRaw.trim().toLowerCase();
  if (!local || local.length < 2 || local.length > 64) return false;
  if (BLOCKED_ROLE_PREFIXES.has(local)) return false;
  if (PLACEHOLDER_LOCAL_EXACT.has(local)) return false;

  for (const blocked of BLOCKED_ROLE_PREFIXES) {
    if (local.startsWith(`${blocked}+`) || local.startsWith(`${blocked}.`) || local.startsWith(`${blocked}_`)) {
      return false;
    }
  }
  return true;
}

export function classifyEmail(
  emailRaw: string,
  personalOnly: boolean
): { valid: boolean; email: string; domain: string; provider: EmailProvider | null } {
  const cleaned = emailRaw.trim().toLowerCase().replace(/^mailto:/, '').replace(/[.,;:!?)\]>'"]+$/, '');
  const parts = cleaned.split('@');
  if (parts.length !== 2) {
    return { valid: false, email: cleaned, domain: '', provider: null };
  }
  const [localPart, domain] = parts;
  if (!localPart || !domain || !/^[a-z0-9._%+-]+$/i.test(localPart)) {
    return { valid: false, email: cleaned, domain, provider: null };
  }

  const provider = getProviderFromDomain(domain);
  if (!provider) {
    return { valid: false, email: cleaned, domain, provider: null };
  }

  if (personalOnly && !isHumanStyleLocalPart(localPart)) {
    return { valid: false, email: cleaned, domain, provider };
  }

  return { valid: true, email: cleaned, domain, provider };
}

export function getDomainsForLocation(regionId: RegionId, countryName: string, placeInput: string): string[] {
  const region = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];

  // Auto-infer regional domains if user typed a well-known city even when region is 'all'
  const placeLower = placeInput.trim().toLowerCase();
  if (countryName && countryName !== 'all') {
    const country = region.countries.find((c) => c.name === countryName);
    if (country) {
      return country.regionalDomains;
    }
  }

  if (placeLower) {
    for (const r of REGIONS) {
      for (const c of r.countries) {
        if (
          c.name.toLowerCase() === placeLower ||
          c.majorCities.some((city) => city.toLowerCase() === placeLower)
        ) {
          return c.regionalDomains;
        }
      }
    }
  }

  if (regionId !== 'all') {
    return region.defaultRegionalDomains;
  }

  return ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
}

export function getCountryContext(regionId: RegionId, countryName: string, placeInput: string): {
  regionLabel: string;
  countryLabel: string;
  expansionPlaces: string[];
} {
  const region = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];
  const trimmedPlace = placeInput.trim();

  if (countryName && countryName !== 'all') {
    const country = region.countries.find((c) => c.name === countryName);
    return {
      regionLabel: region.label,
      countryLabel: country?.name ?? countryName,
      expansionPlaces: trimmedPlace ? [trimmedPlace] : country?.majorCities ?? [countryName],
    };
  }

  if (trimmedPlace) {
    for (const r of REGIONS) {
      for (const c of r.countries) {
        if (
          c.name.toLowerCase() === trimmedPlace.toLowerCase() ||
          c.majorCities.some((city) => city.toLowerCase() === trimmedPlace.toLowerCase())
        ) {
          return {
            regionLabel: r.label,
            countryLabel: c.name,
            expansionPlaces: [trimmedPlace],
          };
        }
      }
    }
    return {
      regionLabel: region.label,
      countryLabel: regionId === 'all' ? 'Global' : region.label,
      expansionPlaces: [trimmedPlace],
    };
  }

  if (regionId !== 'all') {
    const cities = region.countries.flatMap((c) => c.majorCities.slice(0, 2));
    return {
      regionLabel: region.label,
      countryLabel: region.label,
      expansionPlaces: cities.length > 0 ? cities : [region.label],
    };
  }

  return {
    regionLabel: 'Global',
    countryLabel: 'Global',
    expansionPlaces: [''],
  };
}

export function getCountryCode(regionId: RegionId, countryName: string, placeInput: string): string {
  const region = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];
  if (countryName && countryName !== 'all') {
    const country = region.countries.find((c) => c.name === countryName);
    if (country?.code) return country.code.toLowerCase();
  }

  const trimmedPlace = placeInput.trim().toLowerCase();
  if (trimmedPlace) {
    for (const r of REGIONS) {
      for (const c of r.countries) {
        if (
          c.name.toLowerCase() === trimmedPlace ||
          c.majorCities.some((city) => city.toLowerCase() === trimmedPlace)
        ) {
          return c.code.toLowerCase();
        }
      }
    }
  }

  return 'us';
}

function sanitizeQueryToken(raw: string): string {
  return raw
    .replace(/["'()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildDomainClause(domains: string[]): string {
  const unique = Array.from(new Set(domains));
  return unique[0] ?? 'gmail.com';
}

export interface GeneratedPlatformQuery {
  platform: PlatformId;
  platformLabel: string;
  query: string;
  allSiteVariants: string[];
}

export function buildPlatformQueries(params: SearchParams): GeneratedPlatformQuery[] {
  const domains = getDomainsForLocation(params.region, params.country, params.place);
  const primaryDomain = buildDomainClause(domains);

  const terms: string[] = [];
  const cleanName = sanitizeQueryToken(params.name);
  const cleanPosition = sanitizeQueryToken(params.position);
  const effectivePlace = sanitizeQueryToken(
    params.place.trim() ||
      (params.country && params.country !== 'all' ? params.country : '')
  );

  if (cleanName) terms.push(cleanName);
  if (cleanPosition) terms.push(cleanPosition);
  if (effectivePlace) terms.push(effectivePlace);

  const coreTerms = terms.join(' ');

  return params.platforms.map((platformId) => {
    const meta = PLATFORMS.find((p) => p.id === platformId)!;
    const primaryQuery = [meta.primarySite, coreTerms, primaryDomain]
      .filter(Boolean)
      .join(' ');
    const allSiteVariants = meta.allSites.flatMap((site) =>
      domains.slice(0, 4).map((domain) =>
        [site, coreTerms, domain].filter(Boolean).join(' ')
      )
    );
    return {
      platform: platformId,
      platformLabel: meta.label,
      query: primaryQuery,
      allSiteVariants,
    };
  });
}

export interface BatchQueryStep {
  index: number;
  platform: PlatformId;
  platformLabel: string;
  siteClause: string;
  place: string;
  country: string;
  region: string;
  providerGroup: EmailProvider;
  domains: string[];
  query: string;
  modifier: string;
  page: number;
}

const SEARCH_MODIFIERS = ['', 'email', 'contact', 'inquiries'];

export function buildBatchQueryPlan(params: SearchParams): BatchQueryStep[] {
  const locationDomains = getDomainsForLocation(params.region, params.country, params.place);
  const ctx = getCountryContext(params.region, params.country, params.place);

  // Ensure all 4 major consumer providers plus regional variants are included as individual clean domain queries
  const defaultCoreDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
  const allCandidateDomains = Array.from(
    new Set([...defaultCoreDomains, ...locationDomains])
  );

  const domainEntries: { provider: EmailProvider; domain: string }[] = [];
  for (const domain of allCandidateDomains) {
    const provider = getProviderFromDomain(domain);
    if (provider) {
      domainEntries.push({ provider, domain });
    }
  }

  const steps: BatchQueryStep[] = [];
  let idx = 0;

  const cleanName = sanitizeQueryToken(params.name);
  const cleanPosition = sanitizeQueryToken(params.position);
  const placesToQuery = ctx.expansionPlaces.length > 0 ? ctx.expansionPlaces : [''];
  const maxPages = params.targetCount === 2000 ? 10 : 6;

  // Interleave pages, platforms, and individual clean domain queries (num=10 per page)
  for (let page = 1; page <= maxPages; page++) {
    for (const modifier of SEARCH_MODIFIERS) {
      if (page > 2 && modifier !== '' && modifier !== 'email') continue;
      for (const placeItem of placesToQuery.slice(0, 4)) {
        const cleanPlace = sanitizeQueryToken(placeItem);
        for (const entry of domainEntries) {
          for (const platformId of params.platforms) {
            const meta = PLATFORMS.find((p) => p.id === platformId)!;
            for (const siteClause of meta.allSites) {
              const parts: string[] = [siteClause];
              if (cleanName) parts.push(cleanName);
              if (cleanPosition) parts.push(cleanPosition);
              if (cleanPlace) parts.push(cleanPlace);
              if (modifier) parts.push(modifier);
              parts.push(entry.domain);

              steps.push({
                index: idx++,
                platform: platformId,
                platformLabel: meta.label,
                siteClause,
                place: cleanPlace || ctx.countryLabel,
                country: ctx.countryLabel,
                region: ctx.regionLabel,
                providerGroup: entry.provider,
                domains: [entry.domain],
                query: parts.join(' '),
                modifier,
                page,
              });
            }
          }
        }
      }
    }
  }

  return steps;
}

const PASTE_EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export interface PasteExtractionResult {
  leads: LeadRecord[];
  totalMatched: number;
  filteredNonWhitelist: number;
}

export function extractLeadsFromPastedText(
  rawText: string,
  options: {
    personalOnly: boolean;
    defaultPlatform: PlatformId;
    place: string;
    country: string;
    region: string;
  }
): PasteExtractionResult {
  const lines = rawText.split(/\r?\n/);
  const leads: LeadRecord[] = [];
  const seen = new Set<string>();
  let totalMatched = 0;
  let filteredNonWhitelist = 0;

  const platformLabels: Record<PlatformId, string> = {
    linkedin: 'LinkedIn',
    facebook: 'Facebook',
    instagram: 'Instagram',
    x: 'X.com',
  };

  const defaultSourceUrl: Record<PlatformId, string> = {
    linkedin: 'https://www.linkedin.com',
    facebook: 'https://www.facebook.com',
    instagram: 'https://www.instagram.com',
    x: 'https://x.com',
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const matches = line.match(PASTE_EMAIL_REGEX);
    if (!matches) continue;

    // Look at nearby lines (up to 3 lines above and 1 below) for title / URL / context
    const windowLines = lines
      .slice(Math.max(0, i - 3), Math.min(lines.length, i + 2))
      .map((l) => l.trim())
      .filter(Boolean);

    const contextBlock = windowLines.join(' · ');
    const urlMatch = contextBlock.match(/https?:\/\/[^\s)>"']+/i);
    let sourceUrl = defaultSourceUrl[options.defaultPlatform];
    let platform = options.defaultPlatform;

    if (urlMatch?.[0]) {
      try {
        const parsed = new URL(urlMatch[0]);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          sourceUrl = parsed.toString();
          const host = parsed.hostname.toLowerCase();
          if (host.includes('linkedin.com')) platform = 'linkedin';
          else if (host.includes('facebook.com') || host.includes('fb.com')) platform = 'facebook';
          else if (host.includes('instagram.com')) platform = 'instagram';
          else if (host.includes('x.com') || host.includes('twitter.com')) platform = 'x';
        }
      } catch {
        // keep default
      }
    } else {
      const lowerBlock = contextBlock.toLowerCase();
      if (lowerBlock.includes('linkedin.com')) platform = 'linkedin';
      else if (lowerBlock.includes('facebook.com')) platform = 'facebook';
      else if (lowerBlock.includes('instagram.com')) platform = 'instagram';
      else if (lowerBlock.includes('x.com') || lowerBlock.includes('twitter.com')) platform = 'x';
    }

    // Best-effort name guess from preceding heading line or cleaned current line
    const candidateHeading =
      lines
        .slice(Math.max(0, i - 2), i + 1)
        .map((l) => l.trim())
        .find(
          (l) =>
            l.length >= 3 &&
            !l.startsWith('http') &&
            !l.includes('›') &&
            !l.toLowerCase().startsWith('https://')
        ) || 'Pasted Search Result';

    const cleanName = candidateHeading
      .replace(PASTE_EMAIL_REGEX, '')
      .replace(/\s[-|•—]\s.*$/, '')
      .replace(/[|—-]+$/, '')
      .trim()
      .slice(0, 120) || 'Pasted Lead';

    for (const rawEmail of matches) {
      totalMatched++;
      const classified = classifyEmail(rawEmail, options.personalOnly);
      if (!classified.valid || !classified.provider) {
        filteredNonWhitelist++;
        continue;
      }
      if (seen.has(classified.email)) continue;
      seen.add(classified.email);

      leads.push({
        id: `paste-${classified.email}`,
        name: cleanName,
        snippet: contextBlock.slice(0, 240),
        email: classified.email,
        domain: classified.domain,
        provider: classified.provider,
        platform,
        platformLabel: platformLabels[platform],
        place: options.place || options.country || 'Global',
        country: options.country || 'Global',
        region: options.region || 'Global',
        sourceUrl,
        mxStatus: 'Checking',
      });
    }
  }

  return {
    leads,
    totalMatched,
    filteredNonWhitelist,
  };
}

