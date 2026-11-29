/**
 * Post office classification in the India Post network.
 * - HO: Head Office
 * - SO: Sub Office
 * - BO: Branch Office
 */
export type OfficeType = 'HO' | 'SO' | 'BO';

/**
 * Whether a post office handles direct mail delivery.
 */
export type DeliveryStatus = 'Delivery' | 'Non-Delivery';

/**
 * A single Indian post office record from the curated India Post / data.gov.in dataset.
 * Note: Multiple post offices can share the same 6-digit PIN code.
 */
export interface PostOfficeRecord {
  /** Unique identifier for this post office record */
  id: string;
  /** Official post office name */
  officeName: string;
  /** 6-digit Indian Postal Index Number (PIN) */
  pincode: string;
  /** Post office classification: HO, SO, or BO */
  officeType: OfficeType;
  /** Delivery capability status */
  deliveryStatus: DeliveryStatus;
  /** Postal division name */
  division: string;
  /** Postal region name */
  region: string;
  /** Postal circle name (usually corresponds to state or group of states) */
  circle: string;
  /** Sub-district / taluk / block, when available */
  taluk?: string;
  /** Administrative district name */
  district: string;
  /** State or Union Territory name */
  state: string;
}

/**
 * Result of searching the postal dataset by PIN code or text query (district/office/state).
 */
export interface PinSearchResult {
  /** Original search query provided by caller */
  query: string;
  /** Normalized (trimmed/cleaned) query */
  normalizedQuery: string;
  /** Whether the query was treated as a 6-digit PIN lookup or a text search */
  searchType: 'pincode' | 'text';
  /** True if at least one matching post office record was found */
  found: boolean;
  /** Number of matching records returned */
  totalCount: number;
  /** Matching post office records */
  records: PostOfficeRecord[];
  /** Validated 6-digit PIN code if searchType === 'pincode' and format was valid */
  pincode?: string;
  /** Primary district of matched records (if consistent or first match) */
  district?: string;
  /** Primary state of matched records (if consistent or first match) */
  state?: string;
  /** Human-readable error or empty-state message when not found or invalid */
  error?: string;
}

/**
 * Error codes returned when validating an Indian PIN code.
 */
export type PinValidationErrorCode =
  | 'EMPTY'
  | 'INVALID_FORMAT'
  | 'INVALID_PREFIX'
  | 'NOT_FOUND';

/**
 * Result of validating a 6-digit Indian PIN code against format rules and the dataset.
 */
export interface PostalValidationResult {
  /** Raw input string */
  input: string;
  /** Digits-only / trimmed normalized PIN string */
  normalizedPin: string;
  /** True if the PIN matches the 6-digit Indian PIN format (100000-999999, no leading 0) */
  isValidFormat: boolean;
  /** True if the PIN exists in the local postal dataset */
  existsInDataset: boolean;
  /** Validated 6-digit PIN code when format is valid */
  pincode?: string;
  /** Number of post offices mapped to this PIN code */
  officeCount: number;
  /** Matching post office records for this PIN code */
  records: PostOfficeRecord[];
  /** Machine-readable validation error code, if invalid or not found */
  errorCode?: PinValidationErrorCode;
  /** Human-readable validation message, if invalid or not found */
  errorMessage?: string;
}

/**
 * Summary statistics and attribution metadata for the bundled postal dataset.
 */
export interface PostalDataStats {
  /** Total number of post office records in the dataset */
  totalRecords: number;
  /** Number of distinct 6-digit PIN codes */
  uniquePincodes: number;
  /** Number of distinct states and union territories covered */
  totalStates: number;
  /** Number of distinct districts covered */
  totalDistricts: number;
  /** Sorted list of covered states and union territories */
  states: string[];
  /** Attribution source name */
  source: string;
  /** Dataset license (e.g. GODL-India) */
  license: string;
  /** ISO date string of dataset curation */
  lastUpdated: string;
}
