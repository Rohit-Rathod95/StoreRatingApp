import { useCallback, useEffect, useState } from 'react'
import { MapPin, Search, Star, Store as StoreIcon } from 'lucide-react'
import { api, errorMessage } from '../services/api'
import { CustomerLayout } from '../components/layouts'
import { EmptyState, LoadingSpinner, Pagination, RatingStars, Toast } from '../components/common'

export default function CustomerPage() {
  const [stores, setStores] = useState([])
  const [pagination, setPagination] = useState(null)
  const [search, setSearch] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [sort, setSort] = useState('name')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [page, setPage] = useState(1)

  const load = useCallback(async (pageNumber = page, term = activeSearch) => {
    try {
      const { data } = await api.get('/user/stores', { params: { search: term, sortBy: sort, order: sort === 'average_rating' ? 'DESC' : 'ASC', page: pageNumber, limit: 9 } })
      setStores(data.stores || [])
      setPagination(data.pagination)
      setError('')
    } catch (err) {
      setError(errorMessage(err, 'Could not load stores'))
    } finally {
      setLoading(false)
    }
  }, [activeSearch, page, sort])

  useEffect(() => { load(page, activeSearch) }, [load, page, activeSearch])

  const submitSearch = (event) => {
    event.preventDefault()
    setLoading(true)
    setPage(1)
    const term = search.trim()
    if (term === activeSearch && page === 1) load(1, term)
    else setActiveSearch(term)
  }

  const rateStore = async (store, rating) => {
    try {
      if (store.user_rating) await api.put(`/user/stores/${store.id}/rate`, { rating })
      else await api.post(`/user/stores/${store.id}/rate`, { rating })
      setToast({ type: 'success', message: store.user_rating ? 'Your rating was updated.' : 'Your rating was submitted.' })
      setLoading(true)
      await load(page, activeSearch)
    } catch (err) {
      setToast({ type: 'error', message: errorMessage(err, 'Rating could not be saved') })
    }
  }

  return (
    <CustomerLayout>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <section className="discovery-hero">
        <div><p className="eyebrow">Explore the network</p><h1>Find a store you’ll trust.</h1></div>
        <form className="discovery-search" onSubmit={submitSearch}><Search size={20} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by store name or address" aria-label="Search stores" /><button type="submit">Search</button></form>
      </section>
      <section className="store-section">
        <div className="section-toolbar">
          <div><h2>{activeSearch ? `Results for “${activeSearch}”` : 'Discover stores'}</h2><p>{pagination?.total ?? 0} stores available</p></div>
          <label className="sort-control">Sort by<select value={sort} onChange={(e) => { setLoading(true); setPage(1); setSort(e.target.value) }}><option value="name">Name</option><option value="address">Address</option><option value="average_rating">Highest rating</option></select></label>
        </div>
        {loading ? <LoadingSpinner label="Finding stores..." /> : error ? <EmptyState title="Couldn’t load stores" text={error} /> : stores.length === 0 ? <EmptyState title="No stores found" text="Try a broader name or address." /> : (
          <>
            <div className="store-grid">
              {stores.map((store, index) => (
                <article className="store-card" key={store.id}>
                  <div className={`store-image store-image-${index % 4}`}>
                    <span className="store-category"><StoreIcon size={14} /> Store</span>
                  </div>
                  <div className="store-card-body">
                    <div className="store-card-heading"><h3>{store.name}</h3><div className="average-rating"><Star size={16} fill="currentColor" /><strong>{Number(store.average_rating || 0).toFixed(1)}</strong></div></div>
                    <p className="store-address"><MapPin size={15} />{store.address}</p>
                    <p className="rating-count">{store.total_ratings} {store.total_ratings === 1 ? 'rating' : 'ratings'} from customers</p>
                    <div className="your-rating"><div><span>Your rating</span><strong>{store.user_rating ? `${store.user_rating} / 5` : 'Not rated'}</strong></div><RatingStars value={Number(store.user_rating || 0)} onChange={(rating) => rateStore(store, rating)} size={18} /></div>
                  </div>
                </article>
              ))}
            </div>
            <Pagination pagination={pagination} onPageChange={(nextPage) => { setLoading(true); setPage(nextPage) }} />
          </>
        )}
      </section>
    </CustomerLayout>
  )
}
