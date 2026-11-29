/**
 * Verification status for a user-supplied Indian postal address.
 *
 * - `verified`: PIN code is valid and found, and all supplied geographic fields match postal records.
 * - `partial_match`: PIN code is valid and found, but some fields are missing or only partially match (e.g. locality not matched or district/state omitted).
 * - `mismatch`: PIN code is valid and found, but supplied district or state conflicts with official postal records.
 * - `unknown`: PIN code is invalid in format or not found in the local postal dataset.
 */
export type VerificationStatus =
  | 'verified'
  | 'partial_match'
  | 'mismatch'
  | 'unknown';

/**
 * Input fields submitted for postal-area address verification.
 */
export interface AddressVerificationInput {
  /** 6-digit Indian PIN code (spaces are trimmed/normalized). */
  pincode: string;
  /** User-supplied district name. */
  district?: string;
  /** User-supplied state or union territory name. */
  state?: string;
  /** Optional locality, area, or post office name. */
  locality?: string;
}

/**
 * Per-field comparison outcome between user input and official postal records.
 */
export type FieldComparisonStatus =
  | 'matched'
  | 'mismatched'
  | 'missing'
  | 'not_checked';

export interface FieldComparison {
  /** Identifier of the compared address field. */
  field: 'pincode' | 'district' | 'state' | 'locality';
  /** Human-readable label for UI display. */
  label: string;
  /** Normalized value supplied by the user, or null if omitted/empty. */
  supplied: string | null;
  /** Expected value(s) from official postal records, or null if unavailable. */
  expected: string | null;
  /** Whether the supplied value matched the official record. */
  matched: boolean;
  /** Detailed comparison status for the field. */
  status: FieldComparisonStatus;
  /** Optional explanation for partial or mismatched comparisons. */
  note?: string;
}

/**
 * Result of verifying an address against official Indian postal-area records.
 * Note: This validates postal-area alignment (PIN, district, state, post office)
 * and does NOT verify street-level or doorstep deliverability.
 */
export interface AddressVerificationResult {
  /** Overall verification outcome. */
  status: VerificationStatus;
  /** Concise human-readable summary of the verification result. */
  summary: string;
  /**
   * Explicit disclaimer distinguishing postal-area matching from
   * street-level / doorstep deliverability.
   */
  disclaimer: string;
  /** Normalized 6-digit PIN code if valid, otherwise null. */
  normalizedPincode: string | null;
  /** Whether the input PIN code passed 6-digit Indian PIN format validation. */
  isValidPincodeFormat: boolean;
  /** Field-by-field comparison breakdown. */
  comparisons: FieldComparison[];
  /** Number of post offices associated with the PIN code in the dataset. */
  matchedOfficeCount: number;
  /** Official district name(s) for the PIN code, or null if unknown. */
  matchedDistrict: string | null;
  /** Official state/UT name(s) for the PIN code, or null if unknown. */
  matchedState: string | null;
  /** Official post office names associated with the PIN code. */
  matchedOfficeNames: string[];
}

/**
 * Kind of user action recorded in local search history.
 */
export type SearchHistoryItemType = 'pin_search' | 'address_verify';

/**
 * A single persisted entry in the user's local search/verification history.
 */
export interface SearchHistoryItem {
  /** Unique identifier for the history entry. */
  id: string;
  /** Whether this entry came from a PIN lookup or address verification. */
  type: SearchHistoryItemType;
  /** Normalized query string (e.g., 6-digit PIN or search term). */
  query: string;
  /** 6-digit PIN code associated with the entry, if applicable. */
  pincode?: string;
  /** Primary district associated with the result. */
  district?: string;
  /** Primary state/UT associated with the result. */
  state?: string;
  /** Primary post office name or locality associated with the result. */
  officeName?: string;
  /** Number of matching post offices found. */
  officeCount?: number;
  /** Verification outcome when `type === 'address_verify'`. */
  verificationStatus?: VerificationStatus;
  /** Unix epoch milliseconds when the entry was recorded/updated. */
  timestamp: number;
}
