import { validatePincode } from '@/services/postalSearch';
import type { PostalValidationResult, PostOfficeRecord } from '@/types/postal';
import type {
  AddressVerificationInput,
  AddressVerificationResult,
  FieldComparison,
  VerificationStatus,
} from '@/types/verification';

/**
 * Explicit disclaimer distinguishing postal-area matching from street-level deliverability.
 */
export const POSTAL_AREA_DISCLAIMER =
  'Postal-area verification only: PostWise checks whether your PIN code, district, state, and post office align with India Post records. It does not verify street names, house numbers, or doorstep deliverability.';

const STATE_ALIASES: Record<string, string> = {
  ap: 'andhra pradesh',
  ar: 'arunachal pradesh',
  as: 'assam',
  br: 'bihar',
  cg: 'chhattisgarh',
  ch: 'chandigarh',
  dd: 'dadra and nagar haveli and daman and diu',
  dn: 'dadra and nagar haveli and daman and diu',
  dl: 'delhi',
  'nct of delhi': 'delhi',
  'new delhi': 'delhi',
  ga: 'goa',
  gj: 'gujarat',
  hr: 'haryana',
  hp: 'himachal pradesh',
  jk: 'jammu and kashmir',
  jh: 'jharkhand',
  ka: 'karnataka',
  kl: 'kerala',
  la: 'ladakh',
  ld: 'lakshadweep',
  mp: 'madhya pradesh',
  mh: 'maharashtra',
  mn: 'manipur',
  ml: 'meghalaya',
  mz: 'mizoram',
  nl: 'nagaland',
  od: 'odisha',
  or: 'odisha',
  orissa: 'odisha',
  py: 'puducherry',
  pondicherry: 'puducherry',
  pb: 'punjab',
  rj: 'rajasthan',
  sk: 'sikkim',
  tn: 'tamil nadu',
  tamilnadu: 'tamil nadu',
  tg: 'telangana',
  ts: 'telangana',
  tr: 'tripura',
  uk: 'uttarakhand',
  uttaranchal: 'uttarakhand',
  up: 'uttar pradesh',
  wb: 'west bengal',
  an: 'andaman and nicobar islands',
};

const DISTRICT_ALIASES: Record<string, string> = {
  allahabad: 'prayagraj',
  bangalore: 'bengaluru',
  'bangalore urban': 'bengaluru urban',
  'bangalore rural': 'bengaluru rural',
  baroda: 'vadodara',
  benares: 'varanasi',
  banaras: 'varanasi',
  bombay: 'mumbai',
  calcutta: 'kolkata',
  cochin: 'kochi',
  gurgaon: 'gurugram',
  madras: 'chennai',
  mysore: 'mysuru',
  pondicherry: 'puducherry',
  poona: 'pune',
  trivandrum: 'thiruvananthapuram',
};

function normalizeBasic(value: string | undefined): string {
  if (!value) {
    return '';
  }
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[.,()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeState(value: string | undefined): string {
  const base = normalizeBasic(value);
  if (!base) {
    return '';
  }
  return STATE_ALIASES[base] ?? base;
}

function normalizeDistrict(value: string | undefined): string {
  const base = normalizeBasic(value)
    .replace(/\b(district|dist)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) {
    return '';
  }
  return DISTRICT_ALIASES[base] ?? base;
}

function normalizeLocality(value: string | undefined): string {
  return normalizeBasic(value)
    .replace(/\b(post office|p o|po|s o|so|b o|bo|h o|ho|g p o|gpo)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function uniqueValues(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const val of values) {
    const trimmed = val.trim();
    if (trimmed && !seen.has(trimmed.toLowerCase())) {
      seen.add(trimmed.toLowerCase());
      result.push(trimmed);
    }
  }
  return result;
}

function matchesLocality(suppliedLocality: string, records: PostOfficeRecord[]): boolean {
  const normalizedInput = normalizeLocality(suppliedLocality);
  if (!normalizedInput) {
    return false;
  }

  return records.some((record) => {
    const candidates = [record.officeName, record.taluk ?? ''];
    return candidates.some((candidate) => {
      const normalizedCandidate = normalizeLocality(candidate);
      if (!normalizedCandidate) {
        return false;
      }
      if (normalizedCandidate === normalizedInput) {
        return true;
      }
      if (normalizedInput.length >= 3 && normalizedCandidate.includes(normalizedInput)) {
        return true;
      }
      if (normalizedCandidate.length >= 3 && normalizedInput.includes(normalizedCandidate)) {
        return true;
      }
      return false;
    });
  });
}

export type PincodeValidator = (input: string) => PostalValidationResult;

/**
 * Verify a user-supplied address (PIN code, district, state, and optional locality)
 * against official Indian postal records.
 *
 * Clearly distinguishes postal-area matching from street-level deliverability.
 */
export function verifyAddress(
  input: AddressVerificationInput,
  validator: PincodeValidator = validatePincode
): AddressVerificationResult {
  const suppliedPin = input.pincode?.trim() ?? '';
  const suppliedDistrict = input.district?.trim() ?? '';
  const suppliedState = input.state?.trim() ?? '';
  const suppliedLocality = input.locality?.trim() ?? '';

  const validation = validator(suppliedPin);

  if (!validation.isValidFormat || !validation.existsInDataset || validation.records.length === 0) {
    const pinStatus = !suppliedPin
      ? 'missing'
      : 'mismatched';

    const comparisons: FieldComparison[] = [
      {
        field: 'pincode',
        label: 'PIN Code',
        supplied: suppliedPin || null,
        expected: null,
        matched: false,
        status: pinStatus,
        note: validation.errorMessage ?? 'PIN code could not be verified against postal records.',
      },
      {
        field: 'district',
        label: 'District',
        supplied: suppliedDistrict || null,
        expected: null,
        matched: false,
        status: 'not_checked',
        note: 'Cannot check district without a valid known PIN code.',
      },
      {
        field: 'state',
        label: 'State / UT',
        supplied: suppliedState || null,
        expected: null,
        matched: false,
        status: 'not_checked',
        note: 'Cannot check state without a valid known PIN code.',
      },
      {
        field: 'locality',
        label: 'Locality / Post Office',
        supplied: suppliedLocality || null,
        expected: null,
        matched: false,
        status: 'not_checked',
        note: 'Cannot check locality without a valid known PIN code.',
      },
    ];

    const summary = !validation.isValidFormat
      ? validation.errorMessage ?? 'Invalid 6-digit Indian PIN code format.'
      : `PIN code ${validation.normalizedPin || suppliedPin} was not found in the local India Post dataset.`;

    return {
      status: 'unknown',
      summary,
      disclaimer: POSTAL_AREA_DISCLAIMER,
      normalizedPincode: validation.isValidFormat ? validation.normalizedPin : null,
      isValidPincodeFormat: validation.isValidFormat,
      comparisons,
      matchedOfficeCount: 0,
      matchedDistrict: null,
      matchedState: null,
      matchedOfficeNames: [],
    };
  }

  const records = validation.records;
  const officialDistricts = uniqueValues(records.map((r) => r.district));
  const officialStates = uniqueValues(records.map((r) => r.state));
  const officialOfficeNames = uniqueValues(records.map((r) => r.officeName));

  const primaryDistrict = officialDistricts.join(' / ');
  const primaryState = officialStates.join(' / ');

  const pinComparison: FieldComparison = {
    field: 'pincode',
    label: 'PIN Code',
    supplied: suppliedPin,
    expected: validation.normalizedPin,
    matched: true,
    status: 'matched',
    note: `Found ${records.length} post office${records.length === 1 ? '' : 's'} for PIN ${validation.normalizedPin}.`,
  };

  // District comparison
  let districtComparison: FieldComparison;
  if (!suppliedDistrict) {
    districtComparison = {
      field: 'district',
      label: 'District',
      supplied: null,
      expected: primaryDistrict,
      matched: false,
      status: 'missing',
      note: `District was not provided. Expected: ${primaryDistrict}.`,
    };
  } else {
    const normalizedSuppliedDistrict = normalizeDistrict(suppliedDistrict);
    const districtMatched = officialDistricts.some(
      (d) => normalizeDistrict(d) === normalizedSuppliedDistrict
    );
    districtComparison = {
      field: 'district',
      label: 'District',
      supplied: suppliedDistrict,
      expected: primaryDistrict,
      matched: districtMatched,
      status: districtMatched ? 'matched' : 'mismatched',
      note: districtMatched
        ? undefined
        : `Supplied district "${suppliedDistrict}" does not match "${primaryDistrict}".`,
    };
  }

  // State comparison
  let stateComparison: FieldComparison;
  if (!suppliedState) {
    stateComparison = {
      field: 'state',
      label: 'State / UT',
      supplied: null,
      expected: primaryState,
      matched: false,
      status: 'missing',
      note: `State/UT was not provided. Expected: ${primaryState}.`,
    };
  } else {
    const normalizedSuppliedState = normalizeState(suppliedState);
    const stateMatched = officialStates.some(
      (s) => normalizeState(s) === normalizedSuppliedState
    );
    stateComparison = {
      field: 'state',
      label: 'State / UT',
      supplied: suppliedState,
      expected: primaryState,
      matched: stateMatched,
      status: stateMatched ? 'matched' : 'mismatched',
      note: stateMatched
        ? undefined
        : `Supplied state "${suppliedState}" does not match "${primaryState}".`,
    };
  }

  // Optional locality / post office comparison
  let localityComparison: FieldComparison;
  const expectedOfficesPreview = officialOfficeNames.slice(0, 5).join(', ') +
    (officialOfficeNames.length > 5 ? ` (+${officialOfficeNames.length - 5} more)` : '');

  if (!suppliedLocality) {
    localityComparison = {
      field: 'locality',
      label: 'Locality / Post Office',
      supplied: null,
      expected: expectedOfficesPreview,
      matched: false,
      status: 'not_checked',
      note: 'Optional locality/post office was not provided.',
    };
  } else {
    const localityMatched = matchesLocality(suppliedLocality, records);
    localityComparison = {
      field: 'locality',
      label: 'Locality / Post Office',
      supplied: suppliedLocality,
      expected: expectedOfficesPreview,
      matched: localityMatched,
      status: localityMatched ? 'matched' : 'mismatched',
      note: localityMatched
        ? undefined
        : `No post office name matched "${suppliedLocality}" under PIN ${validation.normalizedPin}; street or colony names may differ from official post office names.`,
    };
  }

  const comparisons = [
    pinComparison,
    districtComparison,
    stateComparison,
    localityComparison,
  ];

  let status: VerificationStatus;
  let summary: string;

  const hasGeoMismatch =
    districtComparison.status === 'mismatched' || stateComparison.status === 'mismatched';
  const hasGeoMissing =
    districtComparison.status === 'missing' || stateComparison.status === 'missing';
  const localityFailed =
    suppliedLocality.length > 0 && localityComparison.status === 'mismatched';

  if (hasGeoMismatch) {
    status = 'mismatch';
    const mismatchedFields = [
      districtComparison.status === 'mismatched' ? 'district' : null,
      stateComparison.status === 'mismatched' ? 'state' : null,
    ]
      .filter(Boolean)
      .join(' and ');
    summary = `PIN ${validation.normalizedPin} belongs to ${primaryDistrict}, ${primaryState}, which conflicts with the supplied ${mismatchedFields}.`;
  } else if (!hasGeoMissing && !localityFailed) {
    status = 'verified';
    summary = `Postal-area match confirmed for PIN ${validation.normalizedPin} (${primaryDistrict}, ${primaryState}) across ${records.length} post office${records.length === 1 ? '' : 's'}.`;
  } else {
    status = 'partial_match';
    if (hasGeoMissing && localityFailed) {
      summary = `PIN ${validation.normalizedPin} (${primaryDistrict}, ${primaryState}) is valid, but district/state details are incomplete and locality "${suppliedLocality}" did not match an official post office name.`;
    } else if (hasGeoMissing) {
      summary = `PIN ${validation.normalizedPin} (${primaryDistrict}, ${primaryState}) is valid, but complete district and state fields are needed for full postal-area verification.`;
    } else {
      summary = `PIN ${validation.normalizedPin} matches ${primaryDistrict}, ${primaryState}, but locality "${suppliedLocality}" did not match an official post office name under this PIN.`;
    }
  }

  return {
    status,
    summary,
    disclaimer: POSTAL_AREA_DISCLAIMER,
    normalizedPincode: validation.normalizedPin,
    isValidPincodeFormat: true,
    comparisons,
    matchedOfficeCount: records.length,
    matchedDistrict: primaryDistrict,
    matchedState: primaryState,
    matchedOfficeNames: officialOfficeNames,
  };
}
