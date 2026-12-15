import { useEffect, useState } from 'react'
import PositionChart from './components/PositionChart.jsx'

async function parseResponse(response, fallbackMessage) {
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error(
      response.ok
        ? 'Unexpected response from server.'
        : 'Backend is unavailable or still starting up. Please try again.'
    )
  }
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || fallbackMessage)
  }
  return data
}

export default function App() {
  const [dashboard, setDashboard] = useState({
    domain: '',
    rows: [],
    days: [],
    lines: {},
  })
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadDashboard() {
      try {
        setLoading(true)
        const response = await fetch('/api/dashboard', { signal: controller.signal })
        const data = await parseResponse(response, 'Failed to load dashboard.')
        setDashboard(data)
        setError('')
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to reach backend.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadDashboard()
    return () => controller.abort()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmed = keyword.trim()
    if (!trimmed || submitting) {
      return
    }

    try {
      setSubmitting(true)
      setError('')
      const response = await fetch('/api/keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: trimmed }),
      })
      const data = await parseResponse(response, 'Something went wrong.')
      setDashboard(data)
      setKeyword('')
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  const alerts = dashboard.rows.filter((row) => row.alert != null)

  return (
    <main className="container">
      <header>
        <span className="brand">
          Rank<span>Tracker</span>
        </span>
        <h1>{dashboard.domain || 'RankPulse'}</h1>
      </header>

      {error && <div className="error">{error}</div>}

      {alerts.length > 0 && (
        <section className="card alerts">
          <h2>Alerts</h2>
          <ul>
            {alerts.map((row) => (
              <li key={row.keyword}>
                <strong>{row.keyword}</strong> <span>{row.alert}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <form className="add-keyword" onSubmit={handleSubmit}>
          <input
            type="text"
            name="keyword"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Add a keyword, e.g. spring boot tutorial"
            maxLength={100}
            aria-label="Keyword"
            required
            autoFocus
            disabled={submitting}
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Checking...' : 'Track'}
          </button>
        </form>

        {loading ? (
          <p className="empty">Loading rankings...</p>
        ) : dashboard.rows.length === 0 ? (
          <p className="empty">
            No keywords yet. Add the searches your customers type into Google.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Keyword</th>
                <th className="num">Position</th>
                <th className="num">Change</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.rows.map((row) => {
                const changeClass = row.change.startsWith('▲')
                  ? 'up'
                  : row.change.startsWith('▼')
                    ? 'down'
                    : ''
                return (
                  <tr key={row.keyword}>
                    <td>{row.keyword}</td>
                    <td className="num position">
                      {row.position == null ? '100+' : `#${row.position}`}
                    </td>
                    <td className={`num change ${changeClass}`.trim()}>
                      {row.change}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>

      {dashboard.days.length > 0 && (
        <section className="card">
          <h2>Position over time</h2>
          <PositionChart days={dashboard.days} lines={dashboard.lines} />
        </section>
      )}
    </main>
  )
}
