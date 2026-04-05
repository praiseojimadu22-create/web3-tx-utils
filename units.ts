import {formatUnits, parseUnits} from 'ethers';

/**
 * Convert a human-readable decimal string to the smallest unit (wei by default).
 *
 * @param amount   Human-readable amount, e.g. '1.5'
 * @param decimals Token decimals (default 18 — ETH/wei)
 */
export function toWei(amount: string, decimals: number = 18): bigint {
  return parseUnits(amount, decimals);
}

/**
 * Convert a raw bigint amount (smallest unit) to a human-readable decimal string.
 *
 * @param amount   Raw bigint value
 * @param decimals Token decimals (default 18)
 */
export function fromWei(amount: bigint, decimals: number = 18): string {
  return formatUnits(amount, decimals);
}

/**
 * Format a raw token amount for display, trimming trailing zeros.
 *
 * @param raw            Raw bigint amount
 * @param decimals       Token decimals
 * @param displayDecimals Max decimal places to show (default: 6)
 *
 * @example formatTokenAmount(1500000n, 6, 2) → '1.50'
 */
export function formatTokenAmount(
  raw: bigint,
  decimals: number,
  displayDecimals: number = 6,
): string {
  const full = formatUnits(raw, decimals);
  const [integer, fraction = ''] = full.split('.');
  const trimmed = fraction.slice(0, displayDecimals).replace(/0+$/, '');
  return trimmed.length > 0 ? `${integer}.${trimmed}` : (integer ?? '0');
}

/**
 * Parse a human-readable token amount string into a raw bigint.
 * Alias for `toWei` with an explicit decimals argument (no default).
 *
 * @param human    Human-readable string, e.g. '42.5'
 * @param decimals Token decimals
 */
export function parseTokenAmount(human: string, decimals: number): bigint {
  return parseUnits(human, decimals);
}
