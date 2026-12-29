export type AssetType = 'REAL_ESTATE' | 'INVOICE' | 'COMMODITY' | 'OTHER'
export type TokenStandard = 'ERC20' | 'ERC721'
export type SubmitState = 'idle' | 'submitting' | 'success' | 'error'

export interface AssetToken {
  standard: TokenStandard
  symbol: string
  decimals: number
  totalSupplyTarget: string
}

export interface Asset {
  assetCode: string
  title: string
  description?: string
  assetType: AssetType
  issuerWallet: string
  recipientWallet?: string
  token: AssetToken
  status?: string
}

export interface AssetSummary {
  assetCode: string
  title: string
  assetType: AssetType
  status?: string
  issuerWallet?: string
  token?: Partial<AssetToken>
}

export interface IngestionResult {
  sha256: string
  chunkCount: number
  status: 'DRAFT'
}

export interface DraftResponse {
  asset: Asset
  ingestion: IngestionResult
}

export interface AssetsListResponse {
  items: AssetSummary[]
}

export interface AssetDetailResponse {
  asset: Asset
  chunksSummary: { count: number; sha256: string }
}

export interface Citation {
  chunkId: string
  index: number
  excerpt: string
}

export interface RagQueryResponse {
  answer: string
  citations: Citation[]
}
