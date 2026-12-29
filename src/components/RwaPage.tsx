import { useState } from 'react'
import RwaDraftForm from './RwaDraftForm'
import DraftsList from './DraftsList'

export default function RwaPage() {
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedCode, setSelectedCode] = useState<string | null>(null)

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center' }}>Tokenización Inmobiliaria — RWA</h1>
      <p style={{ textAlign: 'center', color: '#666' }}>
        Base Sepolia (chainId 84532) · datos de prueba
      </p>
      <RwaDraftForm onCreated={() => setRefreshKey((k) => k + 1)} />
      <DraftsList
        refreshKey={refreshKey}
        selectedCode={selectedCode}
        onSelect={(code) => setSelectedCode(code === selectedCode ? null : code)}
      />
    </div>
  )
}
