import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Building2, Eye, Search, Star, Store, Users, UserPlus } from 'lucide-react'
import { api, errorMessage } from '../services/api'
import { DashboardLayout } from '../components/layouts'
import { EmptyState, LoadingSpinner, Pagination, Toast } from '../components/common'

const roles = { admin: 'Administrator', normal_user: 'Normal user', store_owner: 'Store owner' }

export function AdminOverview() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setStats(data.statistics)).catch((err) => setError(errorMessage(err)))
  }, [])
  return (
    <DashboardLayout title="Overview" subtitle="Enterprise performance at a glance">
      {error ? <EmptyState title="Couldn’t load overview" text={error} /> : !stats ? <LoadingSpinner /> : (
        <><div className="kpi-grid">
          <article className="kpi-card"><div className="kpi-icon coral"><Users size={21} /></div><div><span>Total users</span><strong>{stats.total_users}</strong><small>Across all roles</small></div></article>
          <article className="kpi-card"><div className="kpi-icon blue"><Store size={21} /></div><div><span>Total stores</span><strong>{stats.total_stores}</strong><small>In the network</small></div></article>
          <article className="kpi-card"><div className="kpi-icon green"><Star size={21} /></div><div><span>Total ratings</span><strong>{stats.total_ratings}</strong><small>Submitted by customers</small></div></article>
        </div><div className="dashboard-panel"><div className="panel-heading"><div><p className="eyebrow">Network summary</p><h2>Enterprise directory</h2></div></div><div className="summary-row"><div><Building2 size={18} /><span>Stores registered</span><strong>{stats.total_stores}</strong></div><div><Users size={18} /><span>User accounts</span><strong>{stats.total_users}</strong></div><div><Star size={18} /><span>Customer ratings</span><strong>{stats.total_ratings}</strong></div></div></div></>
      )}
    </DashboardLayout>
  )
}

export function AdminUsers() {
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState(null)
  const [draftFilters, setDraftFilters] = useState({ name: '', email: '', address: '', role: '' })
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' })
  const [sort, setSort] = useState({ sortBy: 'created_at', order: 'DESC' })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const params = { page, limit: 10, sortBy: sort.sortBy, order: sort.order }
      if (filters.name) params.name = filters.name
      if (filters.email) params.email = filters.email
      if (filters.address) params.address = filters.address
      if (filters.role) params.role = filters.role
      const { data } = await api.get('/admin/users', { params })
      setRows(data.users || []); setPagination(data.pagination)
      setError('')
    } catch (err) { setError(errorMessage(err)) } finally { setLoading(false) }
  }, [filters, page, sort])
  useEffect(() => { load() }, [load])
  const search = (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setPage(1)
    setFilters({ ...draftFilters, name: draftFilters.name.trim(), email: draftFilters.email.trim(), address: draftFilters.address.trim() })
  }
  const updateDraft = (field, value) => setDraftFilters({ ...draftFilters, [field]: value })
  const toggleSort = (field) => {
    setLoading(true)
    setSort({ sortBy: field, order: sort.sortBy === field && sort.order === 'ASC' ? 'DESC' : 'ASC' })
  }
  const changePage = (nextPage) => { setLoading(true); setPage(nextPage) }

  return <DashboardLayout title="Users" subtitle="Manage accounts across the enterprise">
    <div className="dashboard-panel">
      <form className="filter-toolbar" onSubmit={search}>
        <label>Name<input value={draftFilters.name} onChange={(e) => updateDraft('name', e.target.value)} placeholder="Filter by name" /></label>
        <label>Email<input type="text" inputMode="email" value={draftFilters.email} onChange={(e) => updateDraft('email', e.target.value)} placeholder="Filter by email" /></label>
        <label>Address<input value={draftFilters.address} onChange={(e) => updateDraft('address', e.target.value)} placeholder="Filter by address" /></label>
        <label>Role<select value={draftFilters.role} onChange={(e) => updateDraft('role', e.target.value)}><option value="">All roles</option><option value="admin">Administrator</option><option value="normal_user">Normal user</option><option value="store_owner">Store owner</option></select></label>
        <button type="submit" className="primary-button"><Search size={16} />Apply filters</button>
        <button type="button" className="secondary-button" onClick={() => { setLoading(true); setDraftFilters({ name: '', email: '', address: '', role: '' }); setFilters({ name: '', email: '', address: '', role: '' }); setPage(1) }}>Clear</button>
        <button type="button" className="primary-button" onClick={() => navigate('/admin/users/new')}><UserPlus size={17} />Create user</button>
      </form>
      {loading ? <LoadingSpinner /> : error ? <EmptyState title="Couldn’t load users" text={error} /> : rows.length === 0 ? <EmptyState title="No users found" /> : <div className="table-wrap"><table><thead><tr><th><button onClick={() => toggleSort('name')}>Name</button></th><th><button onClick={() => toggleSort('email')}>Email</button></th><th><button onClick={() => toggleSort('address')}>Address</button></th><th><button onClick={() => toggleSort('role')}>Role</button></th><th>Details</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td><strong>{row.name}</strong></td><td>{row.email}</td><td>{row.address}</td><td><span className={`role-badge role-${row.role}`}>{roles[row.role]}</span></td><td><button className="icon-button" title={`View ${row.name}`} onClick={() => navigate(`/admin/users/${row.id}`)}><Eye size={17} /></button></td></tr>)}</tbody></table></div>}
      <Pagination pagination={pagination} onPageChange={changePage} />
    </div>
  </DashboardLayout>
}

export function AdminUserDetail() {
  const { id } = useParams()
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api.get(`/admin/users/${id}`).then(({ data }) => setUser(data.user)).catch((err) => setError(errorMessage(err))) }, [id])
  return <DashboardLayout title="User details" subtitle="Account information"><div className="detail-panel">{error ? <EmptyState title="Couldn’t load user" text={error} /> : !user ? <LoadingSpinner /> : <><div className="detail-avatar">{user.name?.charAt(0)}</div><h2>{user.name}</h2><span className={`role-badge role-${user.role}`}>{roles[user.role]}</span><dl><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Address</dt><dd>{user.address}</dd></div><div><dt>Created</dt><dd>{new Date(user.created_at).toLocaleDateString()}</dd></div>{user.role === 'store_owner' && <div><dt>Average store rating</dt><dd>{user.average_rating ? Number(user.average_rating).toFixed(2) : 'No ratings'}</dd></div>}</dl></>}</div></DashboardLayout>
}

export function AdminStores() {
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState(null)
  const [draftFilters, setDraftFilters] = useState({ name: '', email: '', address: '', ownerName: '' })
  const [filters, setFilters] = useState({ name: '', email: '', address: '', ownerName: '' })
  const [sort, setSort] = useState({ sortBy: 'created_at', order: 'DESC' })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/stores', { params: { ...filters, page, limit: 10, ...sort } })
      setRows(data.stores || []); setPagination(data.pagination)
      setError('')
    } catch (err) { setError(errorMessage(err)) } finally { setLoading(false) }
  }, [filters, page, sort])
  useEffect(() => { load() }, [load])
  const submit = (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setPage(1)
    setFilters(Object.fromEntries(Object.entries(draftFilters).map(([field, value]) => [field, value.trim()])))
  }
  const updateDraft = (field, value) => setDraftFilters({ ...draftFilters, [field]: value })
  const toggleSort = (field) => {
    setLoading(true)
    setSort({ sortBy: field, order: sort.sortBy === field && sort.order === 'ASC' ? 'DESC' : 'ASC' })
  }
  const changePage = (nextPage) => { setLoading(true); setPage(nextPage) }
  return <DashboardLayout title="Stores" subtitle="Manage the enterprise store network"><div className="dashboard-panel"><form className="filter-toolbar" onSubmit={submit}>
    <label>Store name<input value={draftFilters.name} onChange={(e) => updateDraft('name', e.target.value)} placeholder="Filter by store name" /></label>
    <label>Email<input type="text" inputMode="email" value={draftFilters.email} onChange={(e) => updateDraft('email', e.target.value)} placeholder="Filter by email" /></label>
    <label>Address<input value={draftFilters.address} onChange={(e) => updateDraft('address', e.target.value)} placeholder="Filter by address" /></label>
    <label>Owner<input value={draftFilters.ownerName} onChange={(e) => updateDraft('ownerName', e.target.value)} placeholder="Filter by owner" /></label>
    <button type="submit" className="primary-button"><Search size={16} />Apply filters</button>
    <button type="button" className="secondary-button" onClick={() => { setLoading(true); setDraftFilters({ name: '', email: '', address: '', ownerName: '' }); setFilters({ name: '', email: '', address: '', ownerName: '' }); setPage(1) }}>Clear</button>
    <button type="button" className="primary-button" onClick={() => navigate('/admin/stores/new')}><Store size={17} />Create store</button>
  </form>{loading ? <LoadingSpinner /> : error ? <EmptyState title="Couldn’t load stores" text={error} /> : rows.length === 0 ? <EmptyState title="No stores found" /> : <div className="table-wrap"><table><thead><tr><th><button onClick={() => toggleSort('name')}>Store</button></th><th><button onClick={() => toggleSort('email')}>Email</button></th><th><button onClick={() => toggleSort('address')}>Address</button></th><th><button onClick={() => toggleSort('owner_name')}>Owner</button></th><th><button onClick={() => toggleSort('average_rating')}>Rating</button></th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td><strong>{row.name}</strong></td><td>{row.email}</td><td>{row.address}</td><td>{row.owner_name}</td><td><span className="table-rating"><Star size={14} fill="currentColor" />{row.average_rating ? Number(row.average_rating).toFixed(1) : '—'} <small>({row.total_ratings})</small></span></td></tr>)}</tbody></table></div>}<Pagination pagination={pagination} onPageChange={changePage} /></div></DashboardLayout>
}

export function CreateUserPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'normal_user' })
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.name.trim().length < 20 || form.name.trim().length > 60) return setError('Name must contain 20-60 characters.')
    if (form.address.trim().length > 400) return setError('Address cannot exceed 400 characters.')
    if (!/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/.test(form.password)) return setError('Password must be 8-16 characters with one uppercase letter and one special character.')
    setLoading(true)
    try {
      await api.post('/admin/users', form)
      setToast({ type: 'success', message: 'User created successfully.' })
      setTimeout(() => navigate('/admin/users'), 500)
    } catch (err) { setError(errorMessage(err)) } finally { setLoading(false) }
  }
  return <DashboardLayout title="Create user" subtitle="Add an account to the enterprise"><Toast toast={toast} onClose={() => setToast(null)} /><div className="form-panel"><form onSubmit={submit}>{error && <div className="form-error">{error}</div>}<div className="form-grid"><label>Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={20} maxLength={60} /></label><label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label><label>Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="normal_user">Normal user</option><option value="store_owner">Store owner</option><option value="admin">Administrator</option></select></label><label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label><label className="full-field">Address<textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required maxLength={400} /></label></div><div className="form-actions"><button type="button" className="secondary-button" onClick={() => navigate(-1)}>Cancel</button><button type="submit" className="primary-button" disabled={loading}>{loading ? 'Creating...' : 'Create user'}</button></div></form></div></DashboardLayout>
}

export function CreateStorePage() {
  const navigate = useNavigate()
  const [owners, setOwners] = useState([])
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    api.get('/admin/users', { params: { role: 'store_owner', limit: 100 } })
      .then(({ data }) => setOwners(data.users || []))
      .catch((err) => setError(errorMessage(err)))
  }, [])
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.ownerId) return setError('Select an existing store owner.')
    if (form.address.trim().length > 400) return setError('Address cannot exceed 400 characters.')
    setLoading(true)
    try {
      await api.post('/admin/stores', { ...form, ownerId: Number(form.ownerId) })
      navigate('/admin/stores')
    } catch (err) { setError(errorMessage(err)) } finally { setLoading(false) }
  }
  return <DashboardLayout title="Create store" subtitle="Register a store and assign an existing owner"><div className="form-panel"><form onSubmit={submit}>{error && <div className="form-error">{error}</div>}<div className="form-grid"><label>Store name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label>Store email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label><label className="full-field">Store owner<select value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })} required><option value="">Select a store owner</option>{owners.map((owner) => <option key={owner.id} value={owner.id}>{owner.name} — {owner.email}</option>)}</select></label><label className="full-field">Address<textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required maxLength={400} /></label></div><div className="form-actions"><button type="button" className="secondary-button" onClick={() => navigate(-1)}>Cancel</button><button type="submit" className="primary-button" disabled={loading}>{loading ? 'Creating...' : 'Create store'}</button></div></form></div></DashboardLayout>
}
