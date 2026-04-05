import {getAddress, isAddress, ZeroAddress} from 'ethers';
import type {Provider} from 'ethers';

/**
 * Returns true if `addr` is a syntactically valid Ethereum address
 * (checksummed or not).
 */
export function isValidAddress(addr: string): boolean {
  return isAddress(addr);
}

/**
 * Returns the EIP-55 checksum-encoded form of an address.
 * Throws if the input is not a valid address.
 */
export function checksumAddress(addr: string): string {
  return getAddress(addr);
}

/**
 * Shortens an address for display purposes.
 *
 * @example truncateAddress('0xAbCd...1234', 6, 4) → '0xAbCd…1234'
 */
export function truncateAddress(
  addr: string,
  startLen: number = 6,
  endLen: number = 4,
): string {
  if (!isValidAddress(addr)) {
    throw new Error(`Invalid address: ${addr}`);
  }
  const checksummed = checksumAddress(addr);
  if (checksummed.length <= startLen + endLen) {
    return checksummed;
  }
  return `${checksummed.slice(0, startLen)}…${checksummed.slice(-endLen)}`;
}

/**
 * Case-insensitive comparison of two Ethereum addresses.
 * Throws if either is invalid.
 */
export function areAddressesEqual(a: string, b: string): boolean {
  return checksumAddress(a) === checksumAddress(b);
}

/**
 * Determines whether `addr` is a contract (has deployed bytecode) at the
 * current block. Returns false for EOAs and the zero address.
 *
 * Requires a live provider — mock this in tests.
 */
export async function isContractAddress(
  addr: string,
  provider: Provider,
): Promise<boolean> {
  if (!isValidAddress(addr) || areAddressesEqual(addr, ZeroAddress)) {
    return false;
  }
  const code = await provider.getCode(addr);
  return code !== '0x';
}
