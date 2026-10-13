import { Asset, BASE_FEE, Horizon, Memo, Operation, TransactionBuilder } from "@stellar/stellar-sdk"
import type { NetworkInfo } from "@/lib/api/schemas"

interface PaymentRecipient {
  destination: string
  amount: string
}

interface BuildPaymentParams {
  network: NetworkInfo
  sourcePublicKey: string
  recipients: PaymentRecipient[]
  assetCode?: string
  memo?: string
}

async function buildUsdcPaymentTransaction(params: BuildPaymentParams): Promise<string> {
  const { network, sourcePublicKey, recipients, assetCode = "USDC", memo } = params

  const server = new Horizon.Server(network.horizon_url)
  const account = await server.loadAccount(sourcePublicKey)
  const asset = new Asset(assetCode, network.usdc_issuer)

  const builder = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: network.network_passphrase,
  })

  for (const recipient of recipients) {
    builder.addOperation(Operation.payment({ destination: recipient.destination, asset, amount: recipient.amount }))
  }

  if (memo) builder.addMemo(Memo.text(memo.slice(0, 28)))

  return builder.setTimeout(180).build().toXDR()
}

interface SubmitSignedTransactionParams {
  network: NetworkInfo
  signedXdr: string
}

async function submitSignedTransaction(params: SubmitSignedTransactionParams): Promise<string> {
  const { network, signedXdr } = params
  const server = new Horizon.Server(network.horizon_url)
  const transaction = TransactionBuilder.fromXDR(signedXdr, network.network_passphrase)
  const result = await server.submitTransaction(transaction)
  return result.hash
}

export { buildUsdcPaymentTransaction, submitSignedTransaction }
