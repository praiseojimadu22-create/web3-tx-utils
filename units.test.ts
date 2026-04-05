import {
  formatTokenAmount,
  fromWei,
  parseTokenAmount,
  toWei,
} from '../src/units';

// ---------------------------------------------------------------------------
// toWei
// ---------------------------------------------------------------------------

describe('toWei', () => {
  it('converts 1 ETH to 1e18 wei', () => {
    expect(toWei('1')).toBe(1_000_000_000_000_000_000n);
  });

  it('converts 0.5 ETH correctly', () => {
    expect(toWei('0.5')).toBe(500_000_000_000_000_000n);
  });

  it('converts 1 USDC (6 decimals)', () => {
    expect(toWei('1', 6)).toBe(1_000_000n);
  });

  it('converts 0 to 0n', () => {
    expect(toWei('0')).toBe(0n);
  });

  it('handles large amounts without precision loss', () => {
    expect(toWei('1000000', 18)).toBe(1_000_000n * 10n ** 18n);
  });

  it('throws for negative amounts', () => {
    expect(() => toWei('-1')).toThrow();
  });

  it('throws for non-numeric strings', () => {
    expect(() => toWei('abc')).toThrow();
  });
});

// ---------------------------------------------------------------------------
// fromWei
// ---------------------------------------------------------------------------

describe('fromWei', () => {
  it('converts 1e18 to "1.0" ETH', () => {
    expect(fromWei(1_000_000_000_000_000_000n)).toBe('1.0');
  });

  it('converts 1.5 ETH round-trip', () => {
    const raw = toWei('1.5');
    expect(fromWei(raw)).toBe('1.5');
  });

  it('converts 1 USDC (6 decimals)', () => {
    expect(fromWei(1_000_000n, 6)).toBe('1.0');
  });

  it('converts 0n to "0.0"', () => {
    expect(fromWei(0n)).toBe('0.0');
  });
});

// ---------------------------------------------------------------------------
// formatTokenAmount
// ---------------------------------------------------------------------------

describe('formatTokenAmount', () => {
  it('trims trailing zeros', () => {
    // 1.0 USDC (6 decimals)
    expect(formatTokenAmount(1_000_000n, 6)).toBe('1');
  });

  it('respects displayDecimals', () => {
    // 1.505 USDC displayed to 2 dp
    expect(formatTokenAmount(1_505_000n, 6, 2)).toBe('1.5');
  });

  it('handles zero', () => {
    expect(formatTokenAmount(0n, 18)).toBe('0');
  });

  it('formats a fractional ETH amount', () => {
    const half = toWei('0.5');
    const result = formatTokenAmount(half, 18, 4);
    expect(result).toBe('0.5');
  });

  it('limits to displayDecimals without rounding up (truncates)', () => {
    // 1.123456 USDC, display 3 dp → '1.123'
    expect(formatTokenAmount(1_123_456n, 6, 3)).toBe('1.123');
  });

  it('formats amounts with no fractional part', () => {
    expect(formatTokenAmount(42_000_000n, 6, 6)).toBe('42');
  });
});

// ---------------------------------------------------------------------------
// parseTokenAmount
// ---------------------------------------------------------------------------

describe('parseTokenAmount', () => {
  it('parses USDC amount with 6 decimals', () => {
    expect(parseTokenAmount('1', 6)).toBe(1_000_000n);
  });

  it('parses fractional USDC', () => {
    expect(parseTokenAmount('0.5', 6)).toBe(500_000n);
  });

  it('round-trips through formatTokenAmount', () => {
    const original = '42.75';
    const raw = parseTokenAmount(original, 8);
    const formatted = formatTokenAmount(raw, 8, 8);
    expect(formatted).toBe('42.75');
  });

  it('throws for strings with too many decimal places', () => {
    // 1.1234567 — 7 decimal places for a 6-decimal token
    expect(() => parseTokenAmount('1.1234567', 6)).toThrow();
  });
});
