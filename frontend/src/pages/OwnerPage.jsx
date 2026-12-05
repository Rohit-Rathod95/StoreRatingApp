import { useEffect, useState } from 'react'
import { Star, Store, Users } from 'lucide-react'
import { api, errorMessage } from '../services/api'
import { DashboardLayout } from '../components/layouts'
import { EmptyState, LoadingSpinner, Pagination } from '../components/common'

export default function OwnerPage() {
  const [dashboard, setDashboard] = useState(null)
  const [ratings, setRatings] = useState([])
  const [pagination, setPagination] = useState(null)
  const [sort, setSort] = useState({ sortBy: 'created_at', order: 'DESC' })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/owner/dashboard').then(({ data }) => setDashboard(data.dashboard)).catch((err) => setError(errorMessage(err)))
  }, [])

  useEffect(() => {
    api.get('/owner/ratings', { params: { page, limit: 10, ...sort } })
      .then(({ data }) => { setRatings(data.ratings || []); setPagination(data.pagination) })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [page, sort])

  const toggleSort = (field) => {
    setLoading(true)
    setSort({ sortBy: field, order: sort.sortBy === field && sort.order === 'ASC' ? 'DESC' : 'ASC' })
  }
  const changePage = (nextPage) => { setLoading(true); setPage(nextPage) }

  return (
    <DashboardLayout title="Store overview" subtitle="Ratings and customer feedback for your store">
      {error ? <EmptyState title="Couldn’t load owner dashboard" text={error} /> : (
        <>
          {dashboard ? <div className="kpi-grid owner-kpis">
            <article className="kpi-card"><div className="kpi-icon blue"><Store size={21} /></div><div><span>Your store</span><strong className="store-name-kpi">{dashboard.store_name}</strong><small>{dashboard.store_address}</small></div></article>
            <article className="kpi-card"><div className="kpi-icon coral"><Star size={21} /></div><div><span>Average rating</span><strong>{dashboard.average_rating ? Number(dashboard.average_rating).toFixed(1) : '—'}</strong><small>Out of 5</small></div></article>
            <article className="kpi-card"><div className="kpi-icon green"><Users size={21} /></div><div><span>Total ratings</span><strong>{dashboard.total_ratings}</strong><small>Customer submissions</small></div></article>
          </div> : <LoadingSpinner />}
          <div className="dashboard-panel"><div className="panel-heading"><div><p className="eyebrow">Customer feedback</p><h2>Ratings</h2></div></div>
            {loading ? <LoadingSpinner /> : ratings.length === 0 ? <EmptyState title="No ratings yet" text="Customer ratings submitted for your store will appear here." /> : <div className="table-wrap"><table><thead><tr><th><button onClick={() => toggleSort('name')}>Customer</button></th><th>Email</th><th><button onClick={() => toggleSort('rating')}>Rating</button></th><th><button onClick={() => toggleSort('created_at')}>Submitted</button></th></tr></thead><tbody>{ratings.map((row) => <tr key={row.user_id}><td><strong>{row.user_name}</strong></td><td>{row.user_email}</td><td><span className="table-rating"><Star size={14} fill="currentColor" />{row.rating}</span></td><td>{new Date(row.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>}
            <Pagination pagination={pagination} onPageChange={changePage} />
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
