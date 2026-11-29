import { POSTAL_DATASET_METADATA, POSTAL_RECORDS } from '../data/postalRecords';
import type {
  OfficeType,
  PinSearchResult,
  PostalDataStats,
  PostalValidationResult,
  PostOfficeRecord,
} from '../types/postal';

/**
 * Index of PIN code -> all post offices sharing that PIN code.
 */
const pincodeIndex: Map<string, PostOfficeRecord[]> = new Map();

for (const record of POSTAL_RECORDS) {
  const existing = pincodeIndex.get(record.pincode);
  if (existing) {
    existing.push(record);
  } else {
    pincodeIndex.set(record.pincode, [record]);
  }
}

const OFFICE_TYPE_RANK: Record<OfficeType, number> = {
  HO: 0,
  SO: 1,
  BO: 2,
};

/**
 * Normalize text for case-insensitive, punctuation-tolerant matching.
 * Example: "New Delhi G.P.O." -> "new delhi gpo"
 */
export function normalizePostalText(value: string): string {
  return value
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalize a raw PIN input by trimming and removing internal whitespace.
 */
export function normalizePinInput(input: string): string {
  return input.trim().replace(/\s+/g, '');
}

/**
 * Validate a 6-digit Indian PIN code against format rules and the curated dataset.
 * Never invents or extrapolates postal records for unknown PIN codes.
 */
export function validatePincode(input: string): PostalValidationResult {
  const normalizedPin = normalizePinInput(input);

  if (!normalizedPin) {
    return {
      input,
      normalizedPin,
      isValidFormat: false,
      existsInDataset: false,
      officeCount: 0,
      records: [],
      errorCode: 'EMPTY',
      errorMessage: 'PIN code is required. Please enter a 6-digit Indian PIN code.',
    };
  }

  if (/[^0-9]/.test(normalizedPin)) {
    return {
      input,
      normalizedPin,
      isValidFormat: false,
      existsInDataset: false,
      officeCount: 0,
      records: [],
      errorCode: 'INVALID_FORMAT',
      errorMessage: 'PIN code must contain only numeric digits (0-9). Alphabetic characters are not allowed.',
    };
  }

  if (normalizedPin.length < 6) {
    return {
      input,
      normalizedPin,
      isValidFormat: false,
      existsInDataset: false,
      officeCount: 0,
      records: [],
      errorCode: 'INVALID_FORMAT',
      errorMessage: 'Incomplete PIN code. Please enter all 6 digits (e.g., 110001).',
    };
  }

  if (normalizedPin.length > 6) {
    return {
      input,
      normalizedPin,
      isValidFormat: false,
      existsInDataset: false,
      officeCount: 0,
      records: [],
      errorCode: 'INVALID_FORMAT',
      errorMessage: 'Invalid PIN code length. PIN code must be exactly 6 digits.',
    };
  }

  if (!/^[1-9]\d{5}$/.test(normalizedPin)) {
    return {
      input,
      normalizedPin,
      isValidFormat: false,
      existsInDataset: false,
      officeCount: 0,
      records: [],
      errorCode: 'INVALID_PREFIX',
      errorMessage: 'Indian PIN codes cannot start with 0. Valid PIN codes start with 1–9.',
    };
  }

  const matches = pincodeIndex.get(normalizedPin) ?? [];
  if (matches.length === 0) {
    return {
      input,
      normalizedPin,
      isValidFormat: true,
      existsInDataset: false,
      pincode: normalizedPin,
      officeCount: 0,
      records: [],
      errorCode: 'NOT_FOUND',
      errorMessage: 'No matching postal records.',
    };
  }

  return {
    input,
    normalizedPin,
    isValidFormat: true,
    existsInDataset: true,
    pincode: normalizedPin,
    officeCount: matches.length,
    records: [...matches],
  };
}

/**
 * Perform an exact 6-digit PIN code lookup, returning all matching post offices.
 */
export function lookupByPincode(pincode: string): PinSearchResult {
  const validation = validatePincode(pincode);

  if (!validation.existsInDataset) {
    return {
      query: pincode,
      normalizedQuery: validation.normalizedPin,
      searchType: 'pincode',
      found: false,
      totalCount: 0,
      records: [],
      pincode: validation.isValidFormat ? validation.normalizedPin : undefined,
      error: validation.errorMessage,
    };
  }

  const first = validation.records[0];
  return {
    query: pincode,
    normalizedQuery: validation.normalizedPin,
    searchType: 'pincode',
    found: true,
    totalCount: validation.officeCount,
    records: validation.records,
    pincode: validation.pincode,
    district: first?.district,
    state: first?.state,
  };
}

function scoreRecordMatch(record: PostOfficeRecord, normalizedQuery: string): number {
  const office = normalizePostalText(record.officeName);
  const district = normalizePostalText(record.district);
  const state = normalizePostalText(record.state);
  const taluk = record.taluk ? normalizePostalText(record.taluk) : '';
  const division = normalizePostalText(record.division);
  const region = normalizePostalText(record.region);
  const circle = normalizePostalText(record.circle);

  let score = 0;

  if (office === normalizedQuery) score += 100;
  else if (office.startsWith(normalizedQuery)) score += 70;
  else if (office.includes(normalizedQuery)) score += 45;

  if (district === normalizedQuery) score += 85;
  else if (district.startsWith(normalizedQuery)) score += 60;
  else if (district.includes(normalizedQuery)) score += 35;

  if (state === normalizedQuery) score += 80;
  else if (state.startsWith(normalizedQuery)) score += 55;
  else if (state.includes(normalizedQuery)) score += 30;

  if (taluk && taluk.includes(normalizedQuery)) score += 25;
  if (division.includes(normalizedQuery)) score += 20;
  if (region.includes(normalizedQuery)) score += 15;
  if (circle.includes(normalizedQuery)) score += 10;

  return score;
}

/**
 * Search post offices by office name, district, state, taluk, division, or region.
 */
export function searchByText(query: string, limit = 50): PinSearchResult {
  const normalizedQuery = normalizePostalText(query);

  if (!normalizedQuery) {
    return {
      query,
      normalizedQuery,
      searchType: 'text',
      found: false,
      totalCount: 0,
      records: [],
      error: 'Please enter a post office, district, or state name to search.',
    };
  }

  const scored: { record: PostOfficeRecord; score: number }[] = [];

  for (const record of POSTAL_RECORDS) {
    const score = scoreRecordMatch(record, normalizedQuery);
    if (score > 0) {
      scored.push({ record, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.record.deliveryStatus !== b.record.deliveryStatus) {
      return a.record.deliveryStatus === 'Delivery' ? -1 : 1;
    }
    const typeDiff = OFFICE_TYPE_RANK[a.record.officeType] - OFFICE_TYPE_RANK[b.record.officeType];
    if (typeDiff !== 0) return typeDiff;
    return a.record.officeName.localeCompare(b.record.officeName);
  });

  if (scored.length === 0) {
    return {
      query,
      normalizedQuery,
      searchType: 'text',
      found: false,
      totalCount: 0,
      records: [],
      error: `No post offices found matching "${query.trim()}".`,
    };
  }

  const safeLimit = Math.max(1, limit);
  const records = scored.slice(0, safeLimit).map((item) => item.record);
  const first = records[0];

  return {
    query,
    normalizedQuery,
    searchType: 'text',
    found: true,
    totalCount: scored.length,
    records,
    district: first?.district,
    state: first?.state,
  };
}

/**
 * Unified search entry point:
 * - Numeric inputs are routed through 6-digit PIN validation & exact lookup.
 * - Text inputs search across post office name, district, state, and postal divisions.
 */
export function searchPostal(query: string, limit = 50): PinSearchResult {
  const compact = normalizePinInput(query);

  if (!compact) {
    return {
      query,
      normalizedQuery: '',
      searchType: 'text',
      found: false,
      totalCount: 0,
      records: [],
      error: 'Please enter a 6-digit PIN code, post office, district, or state.',
    };
  }

  if (/^\d+$/.test(compact)) {
    return lookupByPincode(query);
  }

  return searchByText(query, limit);
}

/**
 * Return sorted list of all states and union territories in the dataset.
 */
export function getAllStates(): string[] {
  const states = new Set<string>();
  for (const record of POSTAL_RECORDS) {
    states.add(record.state);
  }
  return Array.from(states).sort((a, b) => a.localeCompare(b));
}

/**
 * Return sorted list of districts in the dataset for a given state (case-insensitive).
 */
export function getDistrictsByState(state: string): string[] {
  const normalizedState = normalizePostalText(state);
  const districts = new Set<string>();

  for (const record of POSTAL_RECORDS) {
    if (normalizePostalText(record.state) === normalizedState) {
      districts.add(record.district);
    }
  }

  return Array.from(districts).sort((a, b) => a.localeCompare(b));
}

/**
 * Return summary statistics and GODL-India attribution metadata for the bundled dataset.
 */
export function getPostalDataStats(): PostalDataStats {
  const states = getAllStates();
  const districts = new Set<string>();
  for (const record of POSTAL_RECORDS) {
    districts.add(`${record.state}::${record.district}`);
  }

  return {
    totalRecords: POSTAL_RECORDS.length,
    uniquePincodes: pincodeIndex.size,
    totalStates: states.length,
    totalDistricts: districts.size,
    states,
    source: POSTAL_DATASET_METADATA.source,
    license: POSTAL_DATASET_METADATA.license,
    lastUpdated: POSTAL_DATASET_METADATA.lastUpdated,
  };
}
