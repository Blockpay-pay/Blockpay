// Uses the Stellar Wallets Kit so users can connect any supported wallet
// (Freighter, Albedo, xBull, Lobstr, Rabet, Ledger, WalletConnect, etc.),
// not just Freighter. The kit package is dynamically imported so its
// browser-only modules never execute during server rendering.

class WalletKitError extends Error {}

type KitModule = typeof import("@creit.tech/stellar-wallets-kit/sdk").StellarWalletsKit

let kitPromise: Promise<KitModule> | null = null

function getKit(): Promise<KitModule> {
  if (!kitPromise) {
    kitPromise = Promise.all([
      import("@creit.tech/stellar-wallets-kit/sdk"),
      import("@creit.tech/stellar-wallets-kit/modules/utils"),
    ]).then(([{ StellarWalletsKit }, { defaultModules }]) => {
      StellarWalletsKit.init({ modules: defaultModules() })
      return StellarWalletsKit
    })
  }
  return kitPromise
}

function toErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message
  }
  return fallback
}

async function connectWallet(): Promise<string> {
  const kit = await getKit()
  try {
    const { address } = await kit.authModal()
    return address
  } catch (error) {
    throw new WalletKitError(toErrorMessage(error, "Could not connect to a Stellar wallet."))
  }
}

async function getConnectedAddress(): Promise<string | null> {
  const kit = await getKit()
  try {
    const { address } = await kit.getAddress()
    return address || null
  } catch {
    return null
  }
}

async function signNonceWithWallet(nonce: string, address: string, networkPassphrase: string): Promise<string> {
  const kit = await getKit()
  try {
    const { signedMessage } = await kit.signMessage(nonce, { address, networkPassphrase })
    return signedMessage
  } catch (error) {
    throw new WalletKitError(toErrorMessage(error, "Could not sign the message with your wallet."))
  }
}

async function signTransactionWithWallet(xdr: string, address: string, networkPassphrase: string): Promise<string> {
  const kit = await getKit()
  try {
    const { signedTxXdr } = await kit.signTransaction(xdr, { address, networkPassphrase })
    return signedTxXdr
  } catch (error) {
    throw new WalletKitError(toErrorMessage(error, "Could not sign the transaction with your wallet."))
  }
}

async function disconnectWallet(): Promise<void> {
  const kit = await getKit()
  await kit.disconnect()
}

export {
  WalletKitError,
  connectWallet,
  getConnectedAddress,
  signNonceWithWallet,
  signTransactionWithWallet,
  disconnectWallet,
}
