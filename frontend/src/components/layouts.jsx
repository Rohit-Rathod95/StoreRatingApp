import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Building2, ChevronDown, LayoutDashboard, LogOut, Menu, Store, Users, UserPlus, StoreIcon, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export function Brand({ compact = false }) {
  return (
    <Link className="brand" to="/" aria-label="StoreHub home">
      <span className="brand-mark"><Building2 size={compact ? 18 : 20} /></span>
      <span>STORE<span>HUB</span></span>
    </Link>
  )
}

export function CustomerLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="customer-shell">
      <header className="customer-header">
        <Brand />
        <nav className="customer-nav" aria-label="Primary navigation">
          <NavLink to="/discover">Discover</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <div className="profile-wrap">
          <button className="profile-button" type="button" onClick={() => setMenu(!menu)} aria-expanded={menu}>
            <span className="avatar">{user?.name?.charAt(0) || 'U'}</span>
            <span className="profile-name">{user?.name?.split(' ')[0] || 'Account'}</span>
            <ChevronDown size={16} />
          </button>
          {menu && (
            <div className="profile-menu">
              <div><strong>{user?.name}</strong><span>{user?.email}</span></div>
              <button type="button" onClick={handleLogout}><LogOut size={16} /> Log out</button>
            </div>
          )}
        </div>
      </header>
      <main className="customer-main">{children}</main>
    </div>
  )
}

export function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const isAdmin = user?.role === 'admin'
  const handleLogout = () => { logout(); navigate('/login') }

  const links = isAdmin
    ? [
        { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/admin/users', label: 'Users', icon: Users },
        { to: '/admin/stores', label: 'Stores', icon: Store },
        { to: '/admin/users/new', label: 'Create User', icon: UserPlus },
        { to: '/admin/stores/new', label: 'Create Store', icon: StoreIcon },
      ]
    : [{ to: '/owner', label: 'Overview', icon: LayoutDashboard, end: true }]

  return (
    <div className="dashboard-shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-head"><Brand /><button type="button" className="sidebar-close" onClick={() => setOpen(false)}><X size={18} /></button></div>
        <nav aria-label="Dashboard navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}><Icon size={19} />{label}</NavLink>
          ))}
        </nav>
        <button type="button" className="sidebar-logout" onClick={handleLogout}><LogOut size={18} />Log out</button>
      </aside>
      {open && <button className="sidebar-overlay" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <div className="dashboard-body">
        <header className="dashboard-topbar">
          <button type="button" className="mobile-menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
          <div className="topbar-user"><span className="avatar">{user?.name?.charAt(0) || 'U'}</span><div><strong>{user?.name}</strong><span>{isAdmin ? 'System administrator' : 'Store owner'}</span></div></div>
        </header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  )
}
