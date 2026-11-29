import { POSTAL_RECORDS } from '../../data/postalRecords';
import {
  getAllStates,
  getDistrictsByState,
  getPostalDataStats,
  lookupByPincode,
  normalizePinInput,
  normalizePostalText,
  searchByText,
  searchPostal,
  validatePincode,
} from '../postalSearch';

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (actual !== expected) {
    throw new Error(
      `Assertion failed: ${message} (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`
    );
  }
}

interface TestCase {
  name: string;
  fn: () => void;
}

const tests: TestCase[] = [];

function it(name: string, fn: () => void): void {
  tests.push({ name, fn });
}

it('contains valid, uniquely identified records across all 8 postal zones', () => {
  assert(POSTAL_RECORDS.length >= 50, 'Expected at least 50 curated records');

  const ids = new Set<string>();
  const zones = new Set<string>();
  const officeTypes = new Set<string>();

  for (const record of POSTAL_RECORDS) {
    assert(!ids.has(record.id), `Duplicate record id: ${record.id}`);
    ids.add(record.id);

    assert(/^[1-9]\d{5}$/.test(record.pincode), `Invalid PIN format: ${record.pincode}`);
    zones.add(record.pincode[0]);
    officeTypes.add(record.officeType);

    assert(record.officeName.trim().length > 0, `Empty officeName for ${record.id}`);
    assert(record.district.trim().length > 0, `Empty district for ${record.id}`);
    assert(record.state.trim().length > 0, `Empty state for ${record.id}`);
    assert(record.division.trim().length > 0, `Empty division for ${record.id}`);
    assert(record.region.trim().length > 0, `Empty region for ${record.id}`);
    assert(record.circle.trim().length > 0, `Empty circle for ${record.id}`);
    assert(
      record.deliveryStatus === 'Delivery' || record.deliveryStatus === 'Non-Delivery',
      `Invalid deliveryStatus for ${record.id}`
    );
  }

  for (const zone of ['1', '2', '3', '4', '5', '6', '7', '8']) {
    assert(zones.has(zone), `Missing postal zone ${zone}`);
  }

  assert(officeTypes.has('HO'), 'Dataset should include HO records');
  assert(officeTypes.has('SO'), 'Dataset should include SO records');
  assert(officeTypes.has('BO'), 'Dataset should include BO records');
});

it('models multiple post offices per PIN code where applicable', () => {
  const delhi110001 = lookupByPincode('110001');
  assertEqual(delhi110001.found, true, '110001 should be found');
  assert(delhi110001.totalCount >= 4, '110001 should map to multiple post offices');

  const mumbai400001 = lookupByPincode('400001');
  assertEqual(mumbai400001.found, true, '400001 should be found');
  assert(mumbai400001.totalCount >= 3, '400001 should map to multiple post offices');
});

it('validatePincode validates known 6-digit PIN codes and normalizes whitespace', () => {
  const res = validatePincode(' 110 001 ');
  assertEqual(res.isValidFormat, true, '110 001 format should be valid');
  assertEqual(res.existsInDataset, true, '110001 should exist in dataset');
  assertEqual(res.normalizedPin, '110001', 'normalizedPin should be 110001');
  assertEqual(res.pincode, '110001', 'pincode should be 110001');
  assert(res.officeCount >= 4, 'officeCount should be >= 4');
  assertEqual(res.errorCode, undefined, 'errorCode should be undefined');
});

it('validatePincode rejects empty inputs', () => {
  const res = validatePincode('   ');
  assertEqual(res.isValidFormat, false, 'empty input format should be invalid');
  assertEqual(res.existsInDataset, false, 'empty input should not exist');
  assertEqual(res.errorCode, 'EMPTY', 'errorCode should be EMPTY');
  assert(Boolean(res.errorMessage), 'errorMessage should be present');
});

it('validatePincode rejects non-6-digit or non-numeric inputs', () => {
  for (const bad of ['1100', '1100012', '11000a', 'abcdef']) {
    const res = validatePincode(bad);
    assertEqual(res.isValidFormat, false, `Expected invalid format for ${bad}`);
    assertEqual(res.existsInDataset, false, `Expected existsInDataset=false for ${bad}`);
    assertEqual(res.errorCode, 'INVALID_FORMAT', `Expected INVALID_FORMAT for ${bad}`);
  }
});

it('validatePincode rejects PIN codes starting with 0', () => {
  const res = validatePincode('010001');
  assertEqual(res.isValidFormat, false, 'leading 0 format should be invalid');
  assertEqual(res.existsInDataset, false, 'leading 0 should not exist');
  assertEqual(res.errorCode, 'INVALID_PREFIX', 'errorCode should be INVALID_PREFIX');
});

it('validatePincode returns NOT_FOUND without inventing records for unknown valid-format PINs', () => {
  const res = validatePincode('999999');
  assertEqual(res.isValidFormat, true, '999999 format should be valid');
  assertEqual(res.existsInDataset, false, '999999 should not exist in dataset');
  assertEqual(res.errorCode, 'NOT_FOUND', 'errorCode should be NOT_FOUND');
  assertEqual(res.officeCount, 0, 'officeCount should be 0');
  assertEqual(res.records.length, 0, 'records should be empty');
});

it('lookupByPincode returns matching records, district, and state for a known PIN', () => {
  const res = lookupByPincode('560001');
  assertEqual(res.searchType, 'pincode', 'searchType should be pincode');
  assertEqual(res.found, true, '560001 should be found');
  assertEqual(res.pincode, '560001', 'pincode should be 560001');
  assertEqual(res.district, 'Bengaluru Urban', 'district should be Bengaluru Urban');
  assertEqual(res.state, 'Karnataka', 'state should be Karnataka');
  assert(
    res.records.some((r) => r.officeName.includes('Bengaluru G.P.O.')),
    'records should include Bengaluru G.P.O.'
  );
});

it('lookupByPincode returns empty results and error for unknown PIN', () => {
  const res = lookupByPincode('987654');
  assertEqual(res.found, false, '987654 should not be found');
  assertEqual(res.totalCount, 0, 'totalCount should be 0');
  assertEqual(res.records.length, 0, 'records should be empty');
  assert(Boolean(res.error?.includes('987654')), 'error should mention 987654');
});

it('normalizes text and PIN inputs consistently', () => {
  assertEqual(normalizePostalText('  New Delhi G.P.O. '), 'new delhi gpo', 'normalizePostalText');
  assertEqual(normalizePinInput(' 560 034 '), '560034', 'normalizePinInput');
});

it('searchByText searches by post office name ignoring punctuation', () => {
  const res = searchByText('Connaught Place');
  assertEqual(res.searchType, 'text', 'searchType should be text');
  assertEqual(res.found, true, 'Connaught Place should be found');
  assertEqual(res.records[0]?.pincode, '110001', 'top match should be 110001');
});

it('searchByText searches by district and state', () => {
  const byDistrict = searchByText('Pune');
  assertEqual(byDistrict.found, true, 'Pune should be found');
  assert(
    byDistrict.records.every((r) => r.district === 'Pune'),
    'all Pune results should have district Pune'
  );

  const byState = searchByText('Kerala');
  assertEqual(byState.found, true, 'Kerala should be found');
  assert(
    byState.records.some((r) => r.state === 'Kerala'),
    'Kerala results should include state Kerala'
  );
});

it('searchByText handles unmatched text queries gracefully', () => {
  const res = searchByText('AtlantisUnknownPlace');
  assertEqual(res.found, false, 'unknown place should not be found');
  assertEqual(res.totalCount, 0, 'totalCount should be 0');
  assertEqual(res.records.length, 0, 'records should be empty');
  assert(Boolean(res.error), 'error message should be present');
});

it('searchPostal routes numeric queries to PIN lookup and text queries to text search', () => {
  const pinRes = searchPostal('400001');
  assertEqual(pinRes.searchType, 'pincode', '400001 should route to pincode');
  assertEqual(pinRes.found, true, '400001 should be found');

  const invalidPinRes = searchPostal('1234');
  assertEqual(invalidPinRes.searchType, 'pincode', '1234 should route to pincode');
  assertEqual(invalidPinRes.found, false, '1234 should fail validation');

  const textRes = searchPostal('Hyderabad');
  assertEqual(textRes.searchType, 'text', 'Hyderabad should route to text');
  assertEqual(textRes.found, true, 'Hyderabad should be found');
});

it('getPostalDataStats returns accurate stats and GODL-India attribution', () => {
  const stats = getPostalDataStats();
  assertEqual(stats.totalRecords, POSTAL_RECORDS.length, 'totalRecords matches POSTAL_RECORDS');
  assert(stats.uniquePincodes > 30, 'uniquePincodes > 30');
  assert(stats.totalStates >= 20, 'totalStates >= 20');
  assert(stats.license.includes('GODL-India'), 'license includes GODL-India');
});

it('getAllStates and getDistrictsByState list states and districts accurately', () => {
  const states = getAllStates();
  assert(states.includes('Maharashtra'), 'states includes Maharashtra');
  assert(states.includes('Karnataka'), 'states includes Karnataka');

  const kaDistricts = getDistrictsByState('Karnataka');
  assert(kaDistricts.includes('Bengaluru Urban'), 'Karnataka includes Bengaluru Urban');
  assert(kaDistricts.includes('Mysuru'), 'Karnataka includes Mysuru');
});

export function runPostalSearchTests(): { passed: number; failed: number } {
  let passed = 0;
  let failed = 0;

  for (const t of tests) {
    try {
      t.fn();
      passed += 1;
      console.log(`PASS: ${t.name}`);
    } catch (err) {
      failed += 1;
      console.error(`FAIL: ${t.name}`);
      console.error(err);
    }
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed (total ${tests.length})`);
  if (failed > 0) {
    throw new Error(`${failed} test(s) failed`);
  }
  return { passed, failed };
}

// Run automatically when executed directly in Node
declare const require: { main?: unknown } | undefined;
declare const module: unknown;
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  runPostalSearchTests();
}
