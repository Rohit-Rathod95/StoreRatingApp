import { Link } from 'react-router-dom'
import { Mail, MapPin, UserRound } from 'lucide-react'
import { CustomerLayout } from '../components/layouts'
import { useAuth } from '../hooks/useAuth'

export default function ProfilePage() {
  const { user } = useAuth()

  return (
    <CustomerLayout>
      <section className="profile-page">
        <p className="eyebrow">Your account</p>
        <h1>Profile</h1>
        <p className="profile-lead">Your account details associated with StoreHub.</p>
        <div className="profile-details">
          <div className="profile-detail-icon"><UserRound size={20} /></div>
          <div><span>Name</span><strong>{user?.name || 'Not available'}</strong></div>
          <div className="profile-detail-icon"><Mail size={20} /></div>
          <div><span>Email</span><strong>{user?.email || 'Not available'}</strong></div>
          <div className="profile-detail-icon"><MapPin size={20} /></div>
          <div><span>Address</span><strong>Not available from the current backend API</strong></div>
        </div>
        <p className="profile-api-note">The current API does not provide a profile endpoint to retrieve your address or update account details.</p>
        <Link className="secondary-button profile-back" to="/discover">Back to discover</Link>
      </section>
    </CustomerLayout>
  )
}
