import {
  POSTAL_AREA_DISCLAIMER,
  verifyAddress,
  type PincodeValidator,
} from '@/services/addressVerification';
import {
  clearSearchHistory,
  deleteSearchHistoryItem,
  listSearchHistory,
  resetHistoryStorageAdapter,
  saveSearchHistoryItem,
  setHistoryStorageAdapter,
  type HistoryStorageAdapter,
} from '@/services/searchHistory';
import type { PostalValidationResult, PostOfficeRecord } from '@/types/postal';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (actual !== expected) {
    throw new Error(
      `Assertion failed (${message}): expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
    );
  }
}

const MOCK_DELHI_RECORDS: PostOfficeRecord[] = [
  {
    id: '110001-connaught-place',
    officeName: 'Connaught Place S.O',
    pincode: '110001',
    officeType: 'SO',
    deliveryStatus: 'Non-Delivery',
    division: 'New Delhi Central',
    region: 'Delhi',
    circle: 'Delhi',
    taluk: 'New Delhi',
    district: 'New Delhi',
    state: 'Delhi',
  },
  {
    id: '110001-new-delhi-gpo',
    officeName: 'New Delhi G.P.O.',
    pincode: '110001',
    officeType: 'HO',
    deliveryStatus: 'Delivery',
    division: 'New Delhi Central',
    region: 'Delhi',
    circle: 'Delhi',
    taluk: 'New Delhi',
    district: 'New Delhi',
    state: 'Delhi',
  },
];

const MOCK_BENGALURU_RECORDS: PostOfficeRecord[] = [
  {
    id: '560001-bengaluru-gpo',
    officeName: 'Bengaluru G.P.O.',
    pincode: '560001',
    officeType: 'HO',
    deliveryStatus: 'Delivery',
    division: 'Bengaluru East',
    region: 'Bengaluru',
    circle: 'Karnataka',
    taluk: 'Bengaluru North',
    district: 'Bengaluru',
    state: 'Karnataka',
  },
];

const mockValidator: PincodeValidator = (input: string): PostalValidationResult => {
  const normalized = input.replace(/\s+/g, '').trim();
  if (!normalized) {
    return {
      input,
      normalizedPin: '',
      isValidFormat: false,
      existsInDataset: false,
      officeCount: 0,
      records: [],
      errorCode: 'EMPTY',
      errorMessage: 'Please enter a 6-digit PIN code.',
    };
  }
  if (!/^[1-9][0-9]{5}$/.test(normalized)) {
    return {
      input,
      normalizedPin: normalized,
      isValidFormat: false,
      existsInDataset: false,
      officeCount: 0,
      records: [],
      errorCode: 'INVALID_FORMAT',
      errorMessage: 'PIN code must be 6 digits and cannot start with 0.',
    };
  }
  if (normalized === '110001') {
    return {
      input,
      normalizedPin: '110001',
      isValidFormat: true,
      existsInDataset: true,
      pincode: '110001',
      officeCount: MOCK_DELHI_RECORDS.length,
      records: MOCK_DELHI_RECORDS,
    };
  }
  if (normalized === '560001') {
    return {
      input,
      normalizedPin: '560001',
      isValidFormat: true,
      existsInDataset: true,
      pincode: '560001',
      officeCount: MOCK_BENGALURU_RECORDS.length,
      records: MOCK_BENGALURU_RECORDS,
    };
  }
  return {
    input,
    normalizedPin: normalized,
    isValidFormat: true,
    existsInDataset: false,
    officeCount: 0,
    records: [],
    errorCode: 'NOT_FOUND',
    errorMessage: `PIN code ${normalized} was not found in the local dataset.`,
  };
};

class TestMemoryAdapter implements HistoryStorageAdapter {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

export async function runAddressVerificationTests(): Promise<{
  passed: number;
  tests: string[];
}> {
  const tests: string[] = [];

  // 1. Exact verified match
  {
    const result = verifyAddress(
      {
        pincode: ' 110001 ',
        district: 'New Delhi',
        state: 'Delhi',
        locality: 'Connaught Place',
      },
      mockValidator
    );
    assertEqual(result.status, 'verified', 'exact match status');
    assertEqual(result.normalizedPincode, '110001', 'normalized PIN');
    assertEqual(result.isValidPincodeFormat, true, 'valid PIN format');
    assertEqual(result.matchedOfficeCount, 2, 'matched office count');
    assertEqual(result.matchedDistrict, 'New Delhi', 'matched district');
    assertEqual(result.matchedState, 'Delhi', 'matched state');
    assertEqual(result.disclaimer, POSTAL_AREA_DISCLAIMER, 'disclaimer');
    assert(/street/i.test(result.disclaimer), 'disclaimer mentions street-level');
    assert(/postal-area/i.test(result.disclaimer), 'disclaimer mentions postal-area');
    assert(
      result.comparisons.every((c) => c.matched && c.status === 'matched'),
      'all fields matched'
    );
    tests.push('verifyAddress: exact verified match');
  }

  // 2. State & district aliases
  {
    const delhiResult = verifyAddress(
      { pincode: '110001', district: 'New Delhi District', state: 'DL' },
      mockValidator
    );
    assertEqual(delhiResult.status, 'verified', 'DL alias');

    const blrResult = verifyAddress(
      { pincode: '560001', district: 'Bangalore', state: 'KA' },
      mockValidator
    );
    assertEqual(blrResult.status, 'verified', 'Bangalore + KA alias');
    tests.push('verifyAddress: state and district aliases');
  }

  // 3. Partial match when district or state omitted
  {
    const result = verifyAddress(
      { pincode: '110001', state: 'Delhi' },
      mockValidator
    );
    assertEqual(result.status, 'partial_match', 'missing district status');
    const district = result.comparisons.find((c) => c.field === 'district');
    assertEqual(district?.status, 'missing', 'district comparison missing');
    assertEqual(district?.expected, 'New Delhi', 'expected district populated');
    tests.push('verifyAddress: partial_match on missing district');
  }

  // 4. Partial match when locality does not match post office
  {
    const result = verifyAddress(
      {
        pincode: '110001',
        district: 'New Delhi',
        state: 'Delhi',
        locality: 'Some Random Street Name',
      },
      mockValidator
    );
    assertEqual(result.status, 'partial_match', 'unmatched locality status');
    const locality = result.comparisons.find((c) => c.field === 'locality');
    assertEqual(locality?.status, 'mismatched', 'locality mismatched');
    assert(/post office/i.test(locality?.note ?? ''), 'locality note explains post office');
    tests.push('verifyAddress: partial_match on unmatched locality');
  }

  // 5. Mismatch when district/state conflicts
  {
    const result = verifyAddress(
      { pincode: '110001', district: 'Mumbai', state: 'Maharashtra' },
      mockValidator
    );
    assertEqual(result.status, 'mismatch', 'conflicting district/state');
    assertEqual(
      result.comparisons.find((c) => c.field === 'district')?.status,
      'mismatched',
      'district mismatched'
    );
    assertEqual(
      result.comparisons.find((c) => c.field === 'state')?.status,
      'mismatched',
      'state mismatched'
    );
    tests.push('verifyAddress: mismatch on conflicting district/state');
  }

  // 6. Unknown for invalid format or not found
  {
    const invalidFormat = verifyAddress(
      { pincode: '01234', district: 'New Delhi', state: 'Delhi' },
      mockValidator
    );
    assertEqual(invalidFormat.status, 'unknown', 'invalid format status');
    assertEqual(invalidFormat.isValidPincodeFormat, false, 'invalid format flag');
    assertEqual(invalidFormat.normalizedPincode, null, 'null normalized PIN');

    const notFound = verifyAddress(
      { pincode: '999999', district: 'Unknown', state: 'Unknown' },
      mockValidator
    );
    assertEqual(notFound.status, 'unknown', 'not found status');
    assertEqual(notFound.isValidPincodeFormat, true, 'valid format flag');
    assertEqual(notFound.normalizedPincode, '999999', 'normalized PIN');
    assertEqual(notFound.matchedOfficeCount, 0, 'zero matched offices');
    tests.push('verifyAddress: unknown for invalid format and not found');
  }

  // 7. Search history save, list, deduplicate, delete, clear
  {
    const adapter = new TestMemoryAdapter();
    setHistoryStorageAdapter(adapter);
    try {
      await clearSearchHistory();
      assertEqual((await listSearchHistory()).length, 0, 'initially empty');

      await saveSearchHistoryItem({
        id: 'item-1',
        type: 'pin_search',
        query: '110001',
        pincode: '110001',
        district: 'New Delhi',
        state: 'Delhi',
        officeCount: 2,
        timestamp: 1000,
      });

      await saveSearchHistoryItem({
        id: 'item-2',
        type: 'pin_search',
        query: '560001',
        pincode: '560001',
        district: 'Bengaluru',
        state: 'Karnataka',
        officeCount: 1,
        timestamp: 2000,
      });

      const afterDedup = await saveSearchHistoryItem({
        id: 'item-3',
        type: 'pin_search',
        query: '110001',
        pincode: '110001',
        district: 'New Delhi',
        state: 'Delhi',
        officeCount: 2,
        timestamp: 3000,
      });

      assertEqual(afterDedup.length, 2, 'deduplicated length');
      assertEqual(afterDedup[0].pincode, '110001', 'most recent first');
      assertEqual(afterDedup[0].id, 'item-3', 'updated id');
      assertEqual(afterDedup[1].pincode, '560001', 'older second');

      const withVerify = await saveSearchHistoryItem({
        id: 'item-4',
        type: 'address_verify',
        query: '110001',
        pincode: '110001',
        verificationStatus: 'verified',
        timestamp: 4000,
      });
      assertEqual(withVerify.length, 3, 'different type kept separate');

      const afterDelete = await deleteSearchHistoryItem('item-2');
      assertEqual(afterDelete.length, 2, 'length after delete');
      assert(
        afterDelete.every((item) => item.id !== 'item-2'),
        'deleted item removed'
      );

      await clearSearchHistory();
      assertEqual((await listSearchHistory()).length, 0, 'cleared history');
      tests.push('searchHistory: save, list, deduplicate, delete, clear');
    } finally {
      resetHistoryStorageAdapter();
    }
  }

  return { passed: tests.length, tests };
}

// Allow direct execution in Node without requiring @types/node
const nodeProcess = (
  globalThis as {
    process?: { argv?: string[]; exit?: (code: number) => void };
  }
).process;

const isDirectRun =
  nodeProcess !== undefined &&
  Array.isArray(nodeProcess.argv) &&
  nodeProcess.argv.some((arg) => arg.includes('addressVerification.test'));

if (isDirectRun) {
  runAddressVerificationTests()
    .then(({ passed, tests }) => {
      console.log(`PASS: ${passed}/${tests.length} test suites passed`);
      for (const name of tests) {
        console.log(`  ✓ ${name}`);
      }
    })
    .catch((err: unknown) => {
      console.error('FAIL:', err);
      nodeProcess?.exit?.(1);
    });
}
