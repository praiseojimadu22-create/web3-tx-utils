import {formatUnits, parseUnits} from 'ethers';
import type {Provider, TransactionRequest} from 'ethers';

export interface GasPrices {
  /** Slow tier — typically 10th percentile of recent base fees */
  slow: bigint;
  /** Standard — current block base fee */
  standard: bigint;
  /** Fast — 2× standard for priority inclusion */
  fast: bigint;
}

/**
 * Estimate the gas units required for a transaction.
 * Returns the estimate with a 20 % buffer applied.
 */
export async function estimateGas(
  provider: Provider,
  tx: TransactionRequest,
): Promise<bigint> {
  const estimate = await provider.estimateGas(tx);
  // Add 20 % buffer to avoid out-of-gas reverts
  return (estimate * 120n) / 100n;
}

/**
 * Derive slow / standard / fast gas prices from the current network state.
 * Uses EIP-1559 `feeData` when available, falls back to `gasPrice`.
 */
export async function getGasPrices(provider: Provider): Promise<GasPrices> {
  const feeData = await provider.getFeeData();

  if (feeData.maxFeePerGas != null) {
    // EIP-1559 network
    const base = feeData.maxFeePerGas;
    return {
      slow: (base * 80n) / 100n,
      standard: base,
      fast: (base * 150n) / 100n,
    };
  }

  // Legacy network
  const gasPrice = feeData.gasPrice ?? parseUnits('20', 'gwei');
  return {
    slow: (gasPrice * 80n) / 100n,
    standard: gasPrice,
    fast: (gasPrice * 130n) / 100n,
  };
}

/**
 * Format a gas price in wei to a human-readable gwei string.
 *
 * @example formatGasPrice(1_500_000_000n) → '1.5 gwei'
 */
export function formatGasPrice(wei: bigint): string {
  const gwei = formatUnits(wei, 'gwei');
  // Trim trailing zeros after decimal point
  const trimmed = gwei.replace(/\.?0+$/, '');
  return `${trimmed} gwei`;
}

/**
 * Calculate the total transaction fee in ETH as a human-readable string.
 *
 * @param gasLimit  Gas units (e.g. from `estimateGas`)
 * @param gasPrice  Gas price in wei (e.g. from `getGasPrices`)
 */
export function calculateTxFee(gasLimit: bigint, gasPrice: bigint): string {
  const feeWei = gasLimit * gasPrice;
  const eth = formatUnits(feeWei, 18);
  return `${eth} ETH`;
}
