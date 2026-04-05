import type {Provider} from 'ethers';

export type TxStatus = 'confirmed' | 'failed' | 'pending';

/**
 * Poll for a transaction receipt until it is confirmed or failed.
 *
 * @param txHash      Transaction hash to poll
 * @param provider    Ethers provider
 * @param maxAttempts Maximum number of polling attempts (default: 40)
 * @param intervalMs  Milliseconds between polls (default: 3000)
 * @returns           Final status: 'confirmed' | 'failed' | 'pending'
 */
export async function pollTxStatus(
  txHash: string,
  provider: Provider,
  maxAttempts: number = 40,
  intervalMs: number = 3000,
): Promise<TxStatus> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const receipt = await provider.getTransactionReceipt(txHash);

    if (receipt !== null) {
      return receipt.status === 1 ? 'confirmed' : 'failed';
    }

    if (attempt < maxAttempts - 1) {
      await new Promise<void>(resolve => setTimeout(resolve, intervalMs));
    }
  }

  return 'pending';
}

/**
 * Extract a human-readable revert reason from an ethers error.
 * Handles common patterns: `reason`, `data`, and `shortMessage`.
 */
export function decodeTxError(error: unknown): string {
  if (error == null) {return 'Unknown error';}

  if (typeof error === 'object') {
    const e = error as Record<string, unknown>;

    // ethers v6 ContractError
    if (typeof e['reason'] === 'string' && e['reason'].length > 0) {
      return e['reason'];
    }

    // ethers v6 shortMessage (UNPREDICTABLE_GAS_LIMIT etc.)
    if (typeof e['shortMessage'] === 'string' && e['shortMessage'].length > 0) {
      return e['shortMessage'];
    }

    // ethers v6 message
    if (typeof e['message'] === 'string' && e['message'].length > 0) {
      // Strip verbose ethers suffix that starts with ' (action='
      const msg = e['message'] as string;
      const cutoff = msg.indexOf(' (action=');
      return cutoff !== -1 ? msg.slice(0, cutoff) : msg;
    }
  }

  if (typeof error === 'string') {return error;}

  return 'Transaction failed';
}

/**
 * Wait until a transaction has at least `confirmations` blocks on top of it.
 * Resolves with the final receipt, or rejects after the first `waitForTransaction`
 * timeout (delegated to the provider).
 *
 * @param txHash        Transaction hash
 * @param provider      Ethers provider
 * @param confirmations Required confirmation depth (default: 1)
 */
export async function waitForConfirmations(
  txHash: string,
  provider: Provider,
  confirmations: number = 1,
): Promise<void> {
  const receipt = await provider.waitForTransaction(txHash, confirmations);
  if (receipt === null) {
    throw new Error(`Transaction ${txHash} not found or timed out`);
  }
  if (receipt.status === 0) {
    throw new Error(`Transaction ${txHash} was reverted`);
  }
}
