import {
  areAddressesEqual,
  checksumAddress,
  isContractAddress,
  isValidAddress,
  truncateAddress,
} from '../src/address';

// ---------------------------------------------------------------------------
// isValidAddress
// ---------------------------------------------------------------------------

describe('isValidAddress', () => {
  it('accepts a valid checksummed address', () => {
    expect(isValidAddress('0x742d35Cc6634C0532925a3b8D4C9D5b4c5A0f5A')).toBe(true);
  });

  it('accepts a lowercase address', () => {
    expect(isValidAddress('0x742d35cc6634c0532925a3b8d4c9d5b4c5a0f5a')).toBe(true);
  });

  it('accepts the zero address', () => {
    expect(isValidAddress('0x0000000000000000000000000000000000000000')).toBe(true);
  });

  it('rejects an address that is too short', () => {
    expect(isValidAddress('0x742d35Cc')).toBe(false);
  });

  it('rejects a non-hex string', () => {
    expect(isValidAddress('not-an-address')).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(isValidAddress('')).toBe(false);
  });

  it('rejects an address with invalid characters', () => {
    expect(isValidAddress('0xGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// checksumAddress
// ---------------------------------------------------------------------------

describe('checksumAddress', () => {
  it('checksums a lowercase address', () => {
    const lower = '0x5aaeb6053f3e94c9b9a09f33669435e7ef1beab';
    const checksummed = checksumAddress(lower);
    // Must start with 0x and be 42 chars
    expect(checksummed).toMatch(/^0x[0-9a-fA-F]{40}$/);
    // Lower and checksummed should be equal case-insensitively
    expect(checksummed.toLowerCase()).toBe(lower.toLowerCase());
  });

  it('is idempotent — calling twice gives the same result', () => {
    const addr = '0x5AAEb6053F3E94C9b9A09f33669435e7Ef1BeAb';
    expect(checksumAddress(addr)).toBe(checksumAddress(addr));
  });

  it('throws for an invalid address', () => {
    expect(() => checksumAddress('not-valid')).toThrow();
  });
});

// ---------------------------------------------------------------------------
// truncateAddress
// ---------------------------------------------------------------------------

describe('truncateAddress', () => {
  const addr = '0x5AAEb6053F3E94C9b9A09f33669435e7Ef1BeAb';

  it('truncates with default lengths (6, 4)', () => {
    const result = truncateAddress(addr);
    expect(result).toMatch(/^0x5AAE/);
    expect(result).toContain('…');
    expect(result).toMatch(/eAb$/i);
  });

  it('uses custom start and end lengths', () => {
    const result = truncateAddress(addr, 8, 6);
    // 8 chars from start: '0x5AAEb6'  (index 0–7)
    expect(result.startsWith('0x5AAEb6')).toBe(true);
    // 6 chars from end: '1BeAb' — actually last 6
    expect(result.endsWith(addr.slice(-6))).toBe(true);
  });

  it('throws for an invalid address', () => {
    expect(() => truncateAddress('bad')).toThrow();
  });
});

// ---------------------------------------------------------------------------
// areAddressesEqual
// ---------------------------------------------------------------------------

describe('areAddressesEqual', () => {
  const a = '0x5AAEb6053F3E94C9b9A09f33669435e7Ef1BeAb';
  const b = '0x5aaeb6053f3e94c9b9a09f33669435e7ef1beab';

  it('returns true for same address in different cases', () => {
    expect(areAddressesEqual(a, b)).toBe(true);
  });

  it('returns false for different addresses', () => {
    const c = '0x0000000000000000000000000000000000000001';
    expect(areAddressesEqual(a, c)).toBe(false);
  });

  it('throws if either address is invalid', () => {
    expect(() => areAddressesEqual('bad', a)).toThrow();
    expect(() => areAddressesEqual(a, 'bad')).toThrow();
  });
});

// ---------------------------------------------------------------------------
// isContractAddress (mocked provider)
// ---------------------------------------------------------------------------

describe('isContractAddress', () => {
  const validAddr = '0x5AAEb6053F3E94C9b9A09f33669435e7Ef1BeAb';

  function makeProvider(code: string) {
    return {getCode: jest.fn().mockResolvedValue(code)};
  }

  it('returns true when provider returns non-empty bytecode', async () => {
    const provider = makeProvider('0x6080604052');
    const result = await isContractAddress(validAddr, provider as any);
    expect(result).toBe(true);
    expect(provider.getCode).toHaveBeenCalledWith(validAddr);
  });

  it('returns false for an EOA (empty bytecode)', async () => {
    const provider = makeProvider('0x');
    expect(await isContractAddress(validAddr, provider as any)).toBe(false);
  });

  it('returns false for the zero address without calling provider', async () => {
    const provider = makeProvider('0x');
    const result = await isContractAddress(
      '0x0000000000000000000000000000000000000000',
      provider as any,
    );
    expect(result).toBe(false);
    expect(provider.getCode).not.toHaveBeenCalled();
  });

  it('returns false for an invalid address without calling provider', async () => {
    const provider = makeProvider('0x');
    const result = await isContractAddress('not-an-address', provider as any);
    expect(result).toBe(false);
    expect(provider.getCode).not.toHaveBeenCalled();
  });
});
