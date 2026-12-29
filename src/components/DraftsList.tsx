import { useCallback, useEffect, useState } from 'react'
import { getAsset, listDrafts, ragQuery } from '../api/rwa'
import type { AssetDetailResponse, AssetSummary, RagQueryResponse } from '../types/rwa'

const buttonStyle: React.CSSProperties = { padding: '6px 12px', cursor: 'pointer' }
const inputStyle: React.CSSProperties = { padding: '6px', marginRight: '8px' }

interface Props {
  refreshKey: number
  selectedCode: string | null
  onSelect: (code: string | null) => void
}

export default function DraftsList({ refreshKey, selectedCode, onSelect }: Props) {
  const [items, setItems] = useState<AssetSummary[]>([])
  const [detail, setDetail] = useState<AssetDetailResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await listDrafts()
      setItems(res.items || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load drafts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load, refreshKey])

  useEffect(() => {
    if (!selectedCode) {
      setDetail(null)
      return
    }
    getAsset(selectedCode)
      .then(setDetail)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load asset'))
  }, [selectedCode])

  return (
    <div style={{ marginTop: '2.5rem' }}>
      <h2 style={{ textAlign: 'center' }}>Borradores (status=DRAFT)</h2>
      {loading && <p>Cargando...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <table border={1} cellPadding={6} style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th>Asset Code</th>
            <th>Title</th>
            <th>Type</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((a) => (
            <tr key={a.assetCode} style={selectedCode === a.assetCode ? { background: '#eef' } : undefined}>
              <td>{a.assetCode}</td>
              <td>{a.title}</td>
              <td>{a.assetType}</td>
              <td>{a.status ?? 'DRAFT'}</td>
              <td>
                <button style={buttonStyle} onClick={() => onSelect(a.assetCode)}>
                  {selectedCode === a.assetCode ? 'Cerrar' : 'Consultar RAG'}
                </button>
              </td>
            </tr>
          ))}
          {items.length === 0 && !loading && (
            <tr><td colSpan={5}>No hay borradores</td></tr>
          )}
        </tbody>
      </table>

      {detail && (
        <div style={{ marginTop: '1rem', padding: '1rem', border: '1px solid #ccc' }}>
          <h3>{detail.asset.assetCode} — {detail.asset.title}</h3>
          <p>
            Issuer: {detail.asset.issuerWallet} · Symbol: {detail.asset.token.symbol} ·{' '}
            Supply: {detail.asset.token.totalSupplyTarget} · Chunks:{' '}
            {detail.chunksSummary.count} · sha256: {detail.chunksSummary.sha256.slice(0, 16)}...
          </p>
          <RagQueryPanel assetCode={detail.asset.assetCode} />
        </div>
      )}
    </div>
  )
}

function RagQueryPanel({ assetCode }: { assetCode: string }) {
  const [question, setQuestion] = useState('')
  const [topK, setTopK] = useState('5')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<RagQueryResponse | null>(null)

  const handleAsk = async () => {
    if (!question.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const k = Number(topK)
      const res = await ragQuery(assetCode, question.trim(), Number.isInteger(k) && k > 0 ? k : undefined)
      setResult(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'RAG query failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h4>Consulta RAG</h4>
      <input
        style={{ ...inputStyle, width: '70%' }}
        placeholder="Pregunta sobre el documento..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />
      <input style={{ ...inputStyle, width: '60px' }} type="number" min={1} value={topK} onChange={(e) => setTopK(e.target.value)} title="topK" />
      <button style={buttonStyle} disabled={loading || !question.trim()} onClick={handleAsk}>
        {loading ? 'Consultando...' : 'Preguntar'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {result && (
        <div style={{ marginTop: '1rem' }}>
          <p style={{ whiteSpace: 'pre-wrap' }}><strong>Respuesta:</strong> {result.answer}</p>
          {result.citations?.length > 0 && (
            <>
              <h5>Citas</h5>
              <ul>
                {result.citations.map((c) => (
                  <li key={c.chunkId}>
                    <em>chunk {c.index} ({c.chunkId.slice(0, 8)}...):</em> {c.excerpt}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  )
}
