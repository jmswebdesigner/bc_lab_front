import { useEffect, useState } from 'react'
import { API_BASE_URL } from './config'
import RwaPage from './components/RwaPage'

type Page = 'users' | 'rwa'
type View = 'login' | 'register' | 'app'

interface User {
  id: string
  name: string
  age: string
  gender: string
  email: string
}

interface ApiResponse<T> {
  status: string
  success?: boolean
  message?: string
  data?: T
  user?: { id: string; name: string; email: string }
}

async function api<T>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const json = (await res.json()) as ApiResponse<T>
  if (!res.ok) throw new Error(json.message || `HTTP ${res.status}`)
  return json
}

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '8px',
  marginBottom: '12px',
  boxSizing: 'border-box',
}

const buttonStyle: React.CSSProperties = {
  padding: '8px 16px',
  cursor: 'pointer',
}

function LoginForm({ onLogin, onGoRegister }: { onLogin: () => void; onGoRegister: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      if (res.success) {
        onLogin()
      } else {
        setError(res.message || 'Login failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '320px' }}>
      <h2>Login</h2>
      <input style={inputStyle} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input style={inputStyle} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button style={buttonStyle} disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>{' '}
      <button type="button" style={buttonStyle} onClick={onGoRegister}>Register</button>
    </form>
  )
}

function RegisterForm({ onBack }: { onBack: () => void }) {
  const [form, setForm] = useState({ name: '', age: '', gender: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    try {
      const res = await api('/save', { method: 'POST', body: JSON.stringify(form) })
      if (res.status === 'ok') {
        setMessage('User created successfully')
      } else {
        setError(res.message || 'Registration failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '320px' }}>
      <h2>Register</h2>
      <input style={inputStyle} placeholder="Name" value={form.name} onChange={set('name')} required />
      <input style={inputStyle} placeholder="Age" value={form.age} onChange={set('age')} required />
      <input style={inputStyle} placeholder="Gender" value={form.gender} onChange={set('gender')} required />
      <input style={inputStyle} type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
      <input style={inputStyle} type="password" placeholder="Password" value={form.password} onChange={set('password')} required />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {message && <p style={{ color: 'green' }}>{message}</p>}
      <button style={buttonStyle} disabled={loading}>{loading ? 'Saving...' : 'Save User'}</button>{' '}
      <button type="button" style={buttonStyle} onClick={onBack}>Back to Login</button>
    </form>
  )
}

function Dashboard() {
  const [message, setMessage] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    api<{ message: string }>('/dashboard')
      .then((res) => setMessage(res.data?.message || res.message || ''))
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load dashboard'))
    api<User[]>('/users')
      .then((res) => setUsers(res.data || []))
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load users'))
  }, [])

  return (
    <div>
      <h2>Dashboard</h2>
      {message && <p>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <h3>Users</h3>
      <table border={1} cellPadding={6} style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>Name</th><th>Age</th><th>Gender</th><th>Email</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.age}</td>
              <td>{u.gender}</td>
              <td>{u.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function UsersApp() {
  const [view, setView] = useState<View>('login')

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      {view === 'login' && (
        <LoginForm onLogin={() => setView('app')} onGoRegister={() => setView('register')} />
      )}
      {view === 'register' && (
        <RegisterForm onBack={() => setView('login')} />
      )}
      {view === 'app' && (
        <>
          <button style={buttonStyle} onClick={() => setView('login')}>Logout</button>
          <Dashboard />
        </>
      )}
    </div>
  )
}

function App() {
  const [page, setPage] = useState<Page>('rwa')

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <nav style={{ marginBottom: '1.5rem' }}>
        <button
          style={{ ...buttonStyle, fontWeight: page === 'rwa' ? 700 : 400 }}
          onClick={() => setPage('rwa')}
        >
          RWA Drafts
        </button>{' '}
        <button
          style={{ ...buttonStyle, fontWeight: page === 'users' ? 700 : 400 }}
          onClick={() => setPage('users')}
        >
          Users
        </button>
      </nav>
      {page === 'rwa' ? <RwaPage /> : <UsersApp />}
    </div>
  )
}

export default App
