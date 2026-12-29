import { useState } from 'react'
import { createDraft, type DraftPayload } from '../api/rwa'
import type { AssetType, DraftResponse, SubmitState, TokenStandard } from '../types/rwa'

const WALLET_RE = /^0x[0-9a-fA-F]{40}$/
const SUPPLY_RE = /^\d+$/

const ASSET_TYPES: AssetType[] = ['REAL_ESTATE', 'INVOICE', 'COMMODITY', 'OTHER']
const TOKEN_STANDARDS: TokenStandard[] = ['ERC20', 'ERC721']

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '10px 12px',
  marginBottom: '4px',
  boxSizing: 'border-box',
  border: '1px solid #ccc',
  borderRadius: '6px',
  fontSize: '14px',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontWeight: 600,
  marginBottom: 6,
  fontSize: '14px',
  color: '#333',
}

const buttonStyle: React.CSSProperties = {
  padding: '10px 20px',
  cursor: 'pointer',
  border: 'none',
  borderRadius: '6px',
  background: '#2563eb',
  color: '#fff',
  fontSize: '14px',
}

const ghostButtonStyle: React.CSSProperties = {
  ...buttonStyle,
  background: '#e5e7eb',
  color: '#111',
}

const fieldStyle: React.CSSProperties = { marginBottom: '16px' }
const rowStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr 1fr',
  gap: '12px',
}

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
}

declare global {
  interface Window {
    ethereum?: EthereumProvider
  }
}

async function connectMetaMask(): Promise<string | null> {
  if (!window.ethereum) return null
  await window.ethereum.request({ method: 'eth_requestAccounts' })
  const accounts = (await window.ethereum.request({ method: 'eth_accounts' })) as string[]
  return accounts[0] ?? null
}

interface FormState {
  assetCode: string
  title: string
  description: string
  assetType: AssetType
  issuerWallet: string
  recipientWallet: string
  tokenStandard: TokenStandard
  symbol: string
  decimals: string
  totalSupplyTarget: string
  documentText: string
  file: File | null
}

const initialForm: FormState = {
  assetCode: 'EDIF-ALTAMIRA-01',
  title: 'Torre Altamira — Local comercial 101',
  description: 'Activo inmobiliario tokenizado de prueba. Local comercial en planta baja, 85 m², Ciudad de México.',
  assetType: 'REAL_ESTATE',
  issuerWallet: '0x000000000000000000000000000000000000dEaD',
  recipientWallet: '',
  tokenStandard: 'ERC20',
  symbol: 'ALT',
  decimals: '18',
  totalSupplyTarget: '1000000000000000000000',
  documentText: 'AVALÚO DE PRUEBA\n\nInmueble: Local comercial 101, Torre Altamira.\nSuperficie: 85 m².\nValor estimado: 8,500,000 MXN.\nUbicación: Ciudad de México.\nFecha: 2026-12-29.\nEste documento es solo para fines de prueba del laboratorio de tokenización.',
  file: null,
}

export default function RwaDraftForm({ onCreated }: { onCreated: () => void }) {
  const [form, setForm] = useState<FormState>(initialForm)
  const [state, setState] = useState<SubmitState>('idle')
  const [error, setError] = useState('')
  const [result, setResult] = useState<DraftResponse | null>(null)

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const validate = (): string | null => {
    if (!form.assetCode.trim()) return 'assetCode is required'
    if (!form.title.trim()) return 'title is required'
    if (!WALLET_RE.test(form.issuerWallet)) return 'issuerWallet must be a valid 0x address'
    if (form.recipientWallet && !WALLET_RE.test(form.recipientWallet))
      return 'recipientWallet must be a valid 0x address'
    if (!form.symbol.trim()) return 'symbol is required'
    if (!SUPPLY_RE.test(form.totalSupplyTarget))
      return 'totalSupplyTarget must be an integer string (base units, no floats)'
    const decimals = Number(form.decimals)
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255)
      return 'decimals must be an integer between 0 and 255'
    if (!form.file && !form.documentText.trim())
      return 'Provide a document file or document text'
    return null
  }

  const handleMetaMask = async () => {
    try {
      const address = await connectMetaMask()
      if (address) set('issuerWallet', address)
      else setError('MetaMask not detected or no account authorized')
    } catch {
      setError('MetaMask connection rejected')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const validationError = validate()
    if (validationError) {
      setState('error')
      setError(validationError)
      return
    }
    setState('submitting')
    setError('')
    setResult(null)
    try {
      const payload: DraftPayload = {
        assetCode: form.assetCode.trim(),
        title: form.title.trim(),
        description: form.description,
        assetType: form.assetType,
        issuerWallet: form.issuerWallet,
        recipientWallet: form.recipientWallet || undefined,
        tokenStandard: form.tokenStandard,
        symbol: form.symbol.trim(),
        decimals: Number(form.decimals),
        totalSupplyTarget: form.totalSupplyTarget,
        documentText: form.documentText || undefined,
        file: form.file,
      }
      const res = await createDraft(payload)
      setResult(res)
      setState('success')
      setForm(initialForm)
      onCreated()
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Request failed')
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          maxWidth: '640px',
          padding: '32px',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        }}
      >
      <h2 style={{ marginTop: 0, textAlign: 'center' }}>Nuevo borrador RWA</h2>

      <div style={fieldStyle}>
        <label style={labelStyle}>Asset Code *</label>
        <input style={inputStyle} placeholder="EDIF-ALTAMIRA-01" value={form.assetCode} onChange={(e) => set('assetCode', e.target.value)} required />
      </div>

      <div style={fieldStyle}>
        <label style={labelStyle}>Title *</label>
        <input style={inputStyle} value={form.title} onChange={(e) => set('title', e.target.value)} required />
      </div>

      <div style={fieldStyle}>
        <label style={labelStyle}>Description</label>
        <textarea style={{ ...inputStyle, minHeight: '60px' }} value={form.description} onChange={(e) => set('description', e.target.value)} />
      </div>

      <div style={fieldStyle}>
        <label style={labelStyle}>Asset Type *</label>
        <select style={inputStyle} value={form.assetType} onChange={(e) => set('assetType', e.target.value as AssetType)}>
          {ASSET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div style={fieldStyle}>
        <label style={labelStyle}>Issuer Wallet (0x...) *</label>
        <input style={inputStyle} placeholder="0x..." value={form.issuerWallet} onChange={(e) => set('issuerWallet', e.target.value)} required />
        <button type="button" style={ghostButtonStyle} onClick={handleMetaMask}>Conectar MetaMask</button>
      </div>

      <div style={fieldStyle}>
        <label style={labelStyle}>Recipient Wallet (0x..., opcional)</label>
        <input style={inputStyle} placeholder="0x..." value={form.recipientWallet} onChange={(e) => set('recipientWallet', e.target.value)} />
      </div>

      <div style={fieldStyle}>
        <label style={labelStyle}>Token Standard *</label>
        <select style={inputStyle} value={form.tokenStandard} onChange={(e) => set('tokenStandard', e.target.value as TokenStandard)}>
          {TOKEN_STANDARDS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div style={rowStyle}>
        <div style={fieldStyle}>
          <label style={labelStyle}>Symbol *</label>
          <input style={inputStyle} placeholder="e.g. ALT" value={form.symbol} onChange={(e) => set('symbol', e.target.value)} required />
        </div>
        <div style={fieldStyle}>
          <label style={labelStyle}>Decimals</label>
          <input style={inputStyle} type="number" min={0} max={255} value={form.decimals} onChange={(e) => set('decimals', e.target.value)} />
        </div>
        <div style={fieldStyle}>
          <label style={labelStyle}>Total Supply *</label>
          <input style={inputStyle} placeholder="1000000" value={form.totalSupplyTarget} onChange={(e) => set('totalSupplyTarget', e.target.value)} required />
        </div>
      </div>
      <p style={{ marginTop: -8, fontSize: '12px', color: '#666' }}>
        Total Supply en unidades mínimas (string entera, sin decimales ni floats)
      </p>

      <div style={fieldStyle}>
        <label style={labelStyle}>Documento de avalúo (archivo PDF/TXT/JSON)</label>
        <input style={inputStyle} type="file" accept=".pdf,.txt,.json" onChange={(e) => set('file', e.target.files?.[0] ?? null)} />
      </div>

      <div style={fieldStyle}>
        <label style={labelStyle}>...o texto del documento</label>
        <textarea style={{ ...inputStyle, minHeight: '80px' }} placeholder="Pegue aquí el texto del avalúo" value={form.documentText} onChange={(e) => set('documentText', e.target.value)} />
      </div>

      {state === 'error' && <p style={{ color: 'red' }}>{error}</p>}
      {state === 'success' && result && (
        <p style={{ color: 'green' }}>
          Borrador creado: {result.asset.assetCode} — sha256: {result.ingestion.sha256.slice(0, 16)}... —{' '}
          {result.ingestion.chunkCount} chunks — {result.ingestion.status}
        </p>
      )}

      <div style={{ textAlign: 'center' }}>
        <button style={buttonStyle} disabled={state === 'submitting'}>
          {state === 'submitting' ? 'Enviando...' : 'Crear borrador'}
        </button>
      </div>
      </form>
    </div>
  )
}
