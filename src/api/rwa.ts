import { RWA_API_BASE_URL } from '../config'
import type {
  AssetDetailResponse,
  AssetsListResponse,
  DraftResponse,
  RagQueryResponse,
} from '../types/rwa'

export interface DraftPayload {
  assetCode: string
  title: string
  description: string
  assetType: string
  issuerWallet: string
  recipientWallet?: string
  tokenStandard: string
  symbol: string
  decimals: number
  totalSupplyTarget: string
  documentText?: string
  file?: File | null
}

async function parseError(res: Response): Promise<never> {
  let message = `HTTP ${res.status}`
  try {
    const body = await res.json()
    if (body?.message) message = body.message
    else if (typeof body === 'string') message = body
  } catch {
    // keep default message
  }
  throw new Error(message)
}

export async function createDraft(payload: DraftPayload): Promise<DraftResponse> {
  const url = `${RWA_API_BASE_URL}/assets/draft`

  let res: Response
  if (payload.file) {
    const form = new FormData()
    form.append('assetCode', payload.assetCode)
    form.append('title', payload.title)
    form.append('description', payload.description)
    form.append('assetType', payload.assetType)
    form.append('issuerWallet', payload.issuerWallet)
    if (payload.recipientWallet) form.append('recipientWallet', payload.recipientWallet)
    form.append('tokenStandard', payload.tokenStandard)
    form.append('symbol', payload.symbol)
    form.append('decimals', String(payload.decimals))
    form.append('totalSupplyTarget', payload.totalSupplyTarget)
    if (payload.documentText) form.append('documentText', payload.documentText)
    form.append('file', payload.file)
    res = await fetch(url, { method: 'POST', body: form })
  } else {
    const { file: _file, ...json } = payload
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(json),
    })
  }

  if (!res.ok) await parseError(res)
  return res.json() as Promise<DraftResponse>
}

export async function listDrafts(): Promise<AssetsListResponse> {
  const res = await fetch(`${RWA_API_BASE_URL}/assets?status=DRAFT`)
  if (!res.ok) await parseError(res)
  return res.json() as Promise<AssetsListResponse>
}

export async function getAsset(assetCode: string): Promise<AssetDetailResponse> {
  const res = await fetch(`${RWA_API_BASE_URL}/assets/${encodeURIComponent(assetCode)}`)
  if (!res.ok) await parseError(res)
  return res.json() as Promise<AssetDetailResponse>
}

export async function ragQuery(
  assetCode: string,
  question: string,
  topK?: number,
): Promise<RagQueryResponse> {
  const res = await fetch(
    `${RWA_API_BASE_URL}/assets/${encodeURIComponent(assetCode)}/rag/query`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, ...(topK ? { topK } : {}) }),
    },
  )
  if (!res.ok) await parseError(res)
  return res.json() as Promise<RagQueryResponse>
}
