import {
  deriveChildWallet,
  generateMnemonic,
  isValidMnemonic,
  mnemonicToWallet,
} from '../src/wallet';

// ---------------------------------------------------------------------------
// Known test mnemonic (never use with real funds)
// ---------------------------------------------------------------------------

const TEST_MNEMONIC =
  'test test test test test test test test test test test junk';

const TEST_ADDRESS_0 = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const TEST_ADDRESS_1 = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8';

// ---------------------------------------------------------------------------
// generateMnemonic
// ---------------------------------------------------------------------------

describe('generateMnemonic', () => {
  it('returns a 12-word phrase', () => {
    const phrase = generateMnemonic();
    expect(phrase.split(' ')).toHaveLength(12);
  });

  it('generates a different phrase each call', () => {
    const a = generateMnemonic();
    const b = generateMnemonic();
    expect(a).not.toBe(b);
  });

  it('generates a mnemonic that passes isValidMnemonic', () => {
    expect(isValidMnemonic(generateMnemonic())).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// isValidMnemonic
// ---------------------------------------------------------------------------

describe('isValidMnemonic', () => {
  it('accepts the standard test mnemonic', () => {
    expect(isValidMnemonic(TEST_MNEMONIC)).toBe(true);
  });

  it('rejects a phrase with an invalid word', () => {
    expect(isValidMnemonic('invalidword ' + TEST_MNEMONIC.split(' ').slice(1).join(' '))).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(isValidMnemonic('')).toBe(false);
  });

  it('rejects a partial phrase', () => {
    expect(isValidMnemonic('test test test')).toBe(false);
  });

  it('rejects random text', () => {
    expect(isValidMnemonic('this is not a valid ethereum mnemonic phrase at all')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// mnemonicToWallet
// ---------------------------------------------------------------------------

describe('mnemonicToWallet', () => {
  it('derives the correct address from the test mnemonic (index 0)', () => {
    const wallet = mnemonicToWallet(TEST_MNEMONIC);
    expect(wallet.address.toLowerCase()).toBe(TEST_ADDRESS_0.toLowerCase());
  });

  it('returns an HD wallet with a private key', () => {
    const wallet = mnemonicToWallet(TEST_MNEMONIC);
    expect(wallet.privateKey).toMatch(/^0x[0-9a-fA-F]{64}$/);
  });

  it('throws for an invalid mnemonic', () => {
    expect(() => mnemonicToWallet('bad mnemonic phrase')).toThrow(
      /invalid mnemonic/i,
    );
  });

  it('accepts a custom BIP-44 derivation path', () => {
    const wallet = mnemonicToWallet(TEST_MNEMONIC, "m/44'/60'/0'/0/1");
    expect(wallet.address.toLowerCase()).toBe(TEST_ADDRESS_1.toLowerCase());
  });
});

// ---------------------------------------------------------------------------
// deriveChildWallet
// ---------------------------------------------------------------------------

describe('deriveChildWallet', () => {
  it('derives index 0 to the expected address', () => {
    const wallet = deriveChildWallet(TEST_MNEMONIC, 0);
    expect(wallet.address.toLowerCase()).toBe(TEST_ADDRESS_0.toLowerCase());
  });

  it('derives index 1 to the expected address', () => {
    const wallet = deriveChildWallet(TEST_MNEMONIC, 1);
    expect(wallet.address.toLowerCase()).toBe(TEST_ADDRESS_1.toLowerCase());
  });

  it('produces distinct addresses for distinct indices', () => {
    const w0 = deriveChildWallet(TEST_MNEMONIC, 0);
    const w1 = deriveChildWallet(TEST_MNEMONIC, 1);
    const w2 = deriveChildWallet(TEST_MNEMONIC, 2);
    expect(w0.address).not.toBe(w1.address);
    expect(w1.address).not.toBe(w2.address);
  });

  it('throws for a negative index', () => {
    expect(() => deriveChildWallet(TEST_MNEMONIC, -1)).toThrow(
      /non-negative integer/i,
    );
  });

  it('throws for a float index', () => {
    expect(() => deriveChildWallet(TEST_MNEMONIC, 0.5)).toThrow(
      /non-negative integer/i,
    );
  });

  it('throws for an invalid mnemonic', () => {
    expect(() => deriveChildWallet('invalid phrase here', 0)).toThrow(
      /invalid mnemonic/i,
    );
  });
});
