import { useState } from 'react'

interface TestResponse {
  status: string
  data: {
    userId: number
    id: number
    title: string
    body: string
  }
}

function App() {
  const [body, setBody] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  const handleClick = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('http://206.189.70.95:3001/v1/api/test')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json: TestResponse = await res.json()
      setBody(json.data.body)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <button onClick={handleClick} disabled={loading}>
        {loading ? 'Loading...' : 'Fetch Test'}
      </button>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      {body && <p style={{ whiteSpace: 'pre-wrap', maxWidth: '600px' }}>{body}</p>}
    </div>
  )
}

export default App
