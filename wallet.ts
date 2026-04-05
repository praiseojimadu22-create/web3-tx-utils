import {HDNodeWallet, Mnemonic, Wallet, wordlists} from 'ethers';

const DEFAULT_PATH = "m/44'/60'/0'/0/0";
const DERIVATION_BASE = "m/44'/60'/0'/0";

/**
 * Generate a cryptographically secure 12-word BIP-39 mnemonic.
 */
export function generateMnemonic(): string {
  return Wallet.createRandom().mnemonic!.phrase;
}

/**
 * Derive an ethers `HDNodeWallet` from a BIP-39 mnemonic phrase.
 *
 * @param mnemonic  12 or 24-word phrase
 * @param path      BIP-44 derivation path (default: m/44'/60'/0'/0/0)
 */
export function mnemonicToWallet(
  mnemonic: string,
  path: string = DEFAULT_PATH,
): HDNodeWallet {
  if (!isValidMnemonic(mnemonic)) {
    throw new Error('Invalid mnemonic phrase');
  }
  return HDNodeWallet.fromPhrase(mnemonic, undefined, path);
}

/**
 * Returns true if `mnemonic` is a valid BIP-39 phrase (English wordlist).
 */
export function isValidMnemonic(mnemonic: string): boolean {
  try {
    return Mnemonic.isValidMnemonic(mnemonic, wordlists['en']);
  } catch {
    return false;
  }
}

/**
 * Derive the wallet at child index `index` from a mnemonic.
 * Follows the standard BIP-44 Ethereum path: m/44'/60'/0'/0/{index}
 *
 * Useful for generating a sequence of addresses from a single seed phrase
 * (e.g. account 0, 1, 2 … like MetaMask).
 *
 * @param mnemonic  BIP-39 phrase
 * @param index     Child index (0-based)
 */
export function deriveChildWallet(
  mnemonic: string,
  index: number,
): HDNodeWallet {
  if (!isValidMnemonic(mnemonic)) {
    throw new Error('Invalid mnemonic phrase');
  }
  if (index < 0 || !Number.isInteger(index)) {
    throw new Error(`Derivation index must be a non-negative integer, got ${index}`);
  }
  const path = `${DERIVATION_BASE}/${index}`;
  return HDNodeWallet.fromPhrase(mnemonic, undefined, path);
}
