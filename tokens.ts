import {Contract, Interface} from 'ethers';
import type {Provider, TransactionRequest} from 'ethers';
import {checksumAddress} from './address';
import {toWei} from './units';

// Minimal ERC-20 ABI — only the functions we need
const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
];

export interface ERC20Info {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: bigint;
}

/**
 * Fetch the standard ERC-20 metadata for a token contract.
 */
export async function getERC20Info(
  tokenAddress: string,
  provider: Provider,
): Promise<ERC20Info> {
  const token = new Contract(tokenAddress, ERC20_ABI, provider);
  const [name, symbol, decimals, totalSupply] = await Promise.all([
    token['name']() as Promise<string>,
    token['symbol']() as Promise<string>,
    token['decimals']() as Promise<number>,
    token['totalSupply']() as Promise<bigint>,
  ]);
  return {name, symbol, decimals, totalSupply};
}

/**
 * Fetch the ERC-20 balance (raw bigint) of a wallet address.
 */
export async function getERC20Balance(
  tokenAddress: string,
  walletAddress: string,
  provider: Provider,
): Promise<bigint> {
  const token = new Contract(tokenAddress, ERC20_ABI, provider);
  return token['balanceOf'](walletAddress) as Promise<bigint>;
}

/**
 * Build an unsigned ERC-20 `transfer` transaction object, ready to be
 * signed and sent. `amount` should be in human-readable form (e.g. '10.5').
 *
 * @param tokenAddress  Contract address of the ERC-20
 * @param to            Recipient address
 * @param amount        Human-readable amount to transfer
 * @param decimals      Token decimals (obtain via `getERC20Info`)
 */
export function buildTransferTx(
  tokenAddress: string,
  to: string,
  amount: string,
  decimals: number,
): TransactionRequest {
  const iface = new Interface(ERC20_ABI);
  const rawAmount = toWei(amount, decimals);
  const data = iface.encodeFunctionData('transfer', [
    checksumAddress(to),
    rawAmount,
  ]);
  return {
    to: checksumAddress(tokenAddress),
    data,
  };
}
