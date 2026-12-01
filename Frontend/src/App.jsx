import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')

async function apiRequest(path, options = {}, token = localStorage.getItem('forma_auth_token')) {
  let response
  const { headers, ...requestOptions } = options
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...requestOptions,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    })
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Cannot reach the backend. Start it with npm start in Backend and check its MongoDB connection.',
        { cause: error },
      )
    }
    throw error
  }

  if (response.status === 204) return null

  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result.data
}

function AuthPage({ onAuthenticate }) {
  const [isSignup, setIsSignup] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function submitForm(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await onAuthenticate(form, isSignup)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function changeMode(signup) {
    setIsSignup(signup)
    setError('')
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-label={isSignup ? 'Create account' : 'Sign in'}>
        <aside className="auth-aside">
          <a className="brand auth-brand" href="/" aria-label="Forma home">
            <span className="brand-mark">f.</span>
            <span className="brand-name">forma<span className="brand-period">.</span></span>
          </a>
          <div className="auth-aside-copy">
            <span className="auth-kicker">YOUR WORKSPACE, IN FOCUS</span>
            <h1>Good work starts with a clear view.</h1>
            <p>Sign in securely to continue to your store dashboard.</p>
          </div>
          <span className="auth-aside-note">Simple tools. Thoughtful work.</span>
        </aside>
        <div className="auth-content">
          <div className="auth-heading">
            <span className="auth-lock" aria-hidden="true"><Icon name="users" size={19} /></span>
            <h2>{isSignup ? 'Create your account' : 'Welcome back'}</h2>
            <p>{isSignup ? 'Get started with your Forma workspace.' : 'Enter your details to sign in to your account.'}</p>
          </div>
          {error && <p className="api-error auth-error" role="alert">{error}</p>}
          <form className="auth-form" onSubmit={submitForm}>
            {isSignup && (
              <label>
                Full name
                <input name="name" autoComplete="name" required maxLength="100" value={form.name} onChange={updateField} />
              </label>
            )}
            <label>
              Email address
              <input name="email" type="email" autoComplete="email" required maxLength="200" value={form.email} onChange={updateField} />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                required
                minLength="8"
                maxLength="72"
                value={form.password}
                onChange={updateField}
              />
            </label>
            <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'}
            </button>
          </form>
          <p className="auth-switch">
            {isSignup ? 'Already have an account?' : 'New to Forma?'}
            <button type="button" onClick={() => changeMode(!isSignup)} disabled={isSubmitting}>
              {isSignup ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <p className="auth-security">Your account is protected with encrypted passwords and secure sign-in.</p>
        </div>
      </section>
    </main>
  )
}

const navigation = [
  { label: 'Overview', icon: 'grid' },
  { label: 'Analytics', icon: 'chart' },
  { label: 'Customers', icon: 'users' },
]

const periods = {
  '7 days': {
    total: '$24,780',
    points: '0,130 36,110 72,116 108,76 144,89 180,58 216,68 252,38 288,54 324,24 360,42 396,10',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  '30 days': {
    total: '$84,254',
    points: '0,126 36,108 72,115 108,74 144,90 180,54 216,66 252,34 288,48 324,22 360,37 396,8',
    labels: ['1 Jun', '5 Jun', '10 Jun', '15 Jun', '20 Jun', '25 Jun', '30 Jun'],
  },
  '90 days': {
    total: '$218,640',
    points: '0,132 36,120 72,98 108,104 144,72 180,81 216,59 252,67 288,36 324,48 360,18 396,6',
    labels: ['Apr 1', 'Apr 15', 'May 1', 'May 15', 'Jun 1', 'Jun 15', 'Jun 30'],
  },
}

const iconPaths = {
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  chart: <><path d="M4 19V5" /><path d="M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  box: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 8 9 5 9-5" /><path d="M3 8v9l9 5 9-5V8M12 13v9" /></>,
  receipt: <><path d="M4 3h16v18l-4-2-4 2-4-2-4 2V3Z" /><path d="M8 8h8M8 12h8M8 16h4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4L7.1 15a8 8 0 0 1 0-2l-.1-.1-1.4-1.1L7 9.4l1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.8c-1 .9-1.9 1.2-1.9 2.7M12 17h.01" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  arrowUp: <><path d="M7 17 17 7M7 7h10v10" /></>,
  arrowDown: <><path d="M7 7 17 17M17 7v10H7" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></>,
}

function Icon({ name, size = 20, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  )
}

function todayAsInputValue() {
  const today = new Date()
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 10)
}

function TransactionForm({ transaction, saving, error, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    name: transaction?.name || '',
    email: transaction?.email || '',
    product: transaction?.product || '',
    date: transaction?.date || todayAsInputValue(),
    amount: transaction?.amount ?? '',
    status: transaction?.status || 'Pending',
  }))

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function submitForm(event) {
    event.preventDefault()
    onSave({ ...form, amount: Number(form.amount) })
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose()
    }}>
      <section className="transaction-dialog" role="dialog" aria-modal="true" aria-labelledby="transaction-dialog-title">
        <div className="dialog-heading">
          <div>
            <h2 id="transaction-dialog-title">{transaction ? 'Edit transaction' : 'Add transaction'}</h2>
            <p>Changes are saved to your MongoDB database.</p>
          </div>
          <button className="subtle-icon-button" type="button" aria-label="Close dialog" disabled={saving} onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </div>
        {error && <p className="api-error" role="alert">{error}</p>}
        <form className="transaction-form" onSubmit={submitForm}>
          <label>Customer name<input name="name" required maxLength="100" value={form.name} onChange={updateField} /></label>
          <label>Email<input name="email" type="email" required maxLength="200" value={form.email} onChange={updateField} /></label>
          <label>Product<input name="product" required maxLength="120" value={form.product} onChange={updateField} /></label>
          <div className="form-row">
            <label>Date<input name="date" type="date" required value={form.date} onChange={updateField} /></label>
            <label>Amount (USD)<input name="amount" type="number" min="0.01" step="0.01" required value={form.amount} onChange={updateField} /></label>
          </div>
          <label>Status
            <select name="status" value={form.status} onChange={updateField}>
              <option>Completed</option>
              <option>Pending</option>
              <option>Refunded</option>
            </select>
          </label>
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" disabled={saving} onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : transaction ? 'Save changes' : 'Add transaction'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function UserForm({ user, saving, error, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  }))

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function submitForm(event) {
    event.preventDefault()
    onSave(form)
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose()
    }}>
      <section className="transaction-dialog" role="dialog" aria-modal="true" aria-labelledby="user-dialog-title">
        <div className="dialog-heading">
          <div>
            <h2 id="user-dialog-title">{user ? 'Edit user' : 'Add user'}</h2>
            <p>User details are saved to the MongoDB Users database.</p>
          </div>
          <button className="subtle-icon-button" type="button" aria-label="Close dialog" disabled={saving} onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </div>
        {error && <p className="api-error" role="alert">{error}</p>}
        <form className="transaction-form" onSubmit={submitForm}>
          <label>Name<input name="name" required maxLength="100" value={form.name} onChange={updateField} /></label>
          <label>Email<input name="email" type="email" required maxLength="200" value={form.email} onChange={updateField} /></label>
          <label>Phone<input name="phone" type="tel" required maxLength="50" value={form.phone} onChange={updateField} /></label>
          <label>Address<textarea name="address" required maxLength="500" rows="3" value={form.address} onChange={updateField} /></label>
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" disabled={saving} onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : user ? 'Save changes' : 'Add user'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function UsersPage({ users, loading, error, search, onAdd, onEdit, onDelete, deletingId }) {
  const filteredUsers = users.filter((user) => (
    `${user.name} ${user.email} ${user.phone} ${user.address}`.toLowerCase().includes(search.toLowerCase())
  ))

  return (
    <div className="users-page">
      <section className="page-heading users-page-heading">
        <div>
          <div className="eyebrow"><span className="live-dot" /> CUSTOMER DIRECTORY</div>
          <h1>Customers</h1>
          <p>Manage contact details saved in your database.</p>
        </div>
        <div className="heading-actions">
          <button className="button button-primary" type="button" onClick={onAdd}><Icon name="plus" size={17} /> Add user</button>
        </div>
      </section>

      {error && <p className="api-error" role="alert">{error}</p>}

      <section className="panel users-panel">
        <div className="users-panel-heading">
          <div className="users-panel-title">
            <span className="users-panel-icon"><Icon name="users" size={19} /></span>
            <div><h2>All users</h2><p>Your saved customer records</p></div>
          </div>
          <span className="users-count-chip">{users.length} {users.length === 1 ? 'user' : 'users'}</span>
        </div>
        <div className="table-scroll">
          <table className="user-table">
            <thead><tr><th>User</th><th>Phone</th><th>Address</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {loading && <tr><td className="empty-state" colSpan="4">Loading users...</td></tr>}
              {!loading && filteredUsers.map((user) => (
                <tr key={user._id}>
                  <td><div className="customer-cell"><span className="customer-avatar">{user.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span><span><strong>{user.name}</strong><small>{user.email}</small></span></div></td>
                  <td className="user-phone-cell">{user.phone}</td>
                  <td className="user-address-cell">{user.address}</td>
                  <td><div className="row-actions">
                    <button className="subtle-icon-button row-more" type="button" aria-label={`Edit ${user.name}`} onClick={() => onEdit(user)}><Icon name="edit" size={16} /></button>
                    <button className="subtle-icon-button row-more delete-action" type="button" aria-label={`Delete ${user.name}`} disabled={deletingId === user._id} onClick={() => onDelete(user)}><Icon name="trash" size={16} /></button>
                  </div></td>
                </tr>
              ))}
              {!loading && filteredUsers.length === 0 && (
                <tr><td className="empty-state" colSpan="4">
                  {error ? 'Users could not be loaded.' : search ? `No users match “${search}”.` : 'No users yet. Add one to get started.'}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <footer className="page-footer"><span>© 2025 Forma Inc.</span><span>Details saved to MongoDB <i /></span></footer>
    </div>
  )
}

function App() {
  const [authUser, setAuthUser] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(() => Boolean(localStorage.getItem('forma_auth_token')))
  const [activePage, setActivePage] = useState('Overview')
  const [period, setPeriod] = useState('30 days')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState(false)
  const [transactions, setTransactions] = useState([])
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [requestError, setRequestError] = useState('')
  const [isUsersLoading, setIsUsersLoading] = useState(false)
  const [userError, setUserError] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [isSavingUser, setIsSavingUser] = useState(false)
  const [deletingUserId, setDeletingUserId] = useState(null)
  const currentPeriod = periods[period]

  useEffect(() => {
    const token = localStorage.getItem('forma_auth_token')
    if (!token) return undefined

    let isMounted = true
    apiRequest('/auth/me', {}, token)
      .then((user) => {
        if (isMounted) setAuthUser(user)
      })
      .catch(() => {
        localStorage.removeItem('forma_auth_token')
      })
      .finally(() => {
        if (isMounted) setIsAuthLoading(false)
      })

    return () => { isMounted = false }
  }, [])

  useEffect(() => {
    if (!authUser) return undefined

    let isMounted = true
    apiRequest('/transactions')
      .then((data) => {
        if (isMounted) setTransactions(data)
      })
      .catch((error) => {
        if (isMounted) setRequestError(error.message)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => { isMounted = false }
  }, [authUser])

  useEffect(() => {
    if (activePage !== 'Customers' || !authUser) return undefined

    let isMounted = true
    apiRequest('/users')
      .then((data) => {
        if (isMounted) setUsers(data)
      })
      .catch((error) => {
        if (isMounted) setUserError(error.message)
      })
      .finally(() => {
        if (isMounted) setIsUsersLoading(false)
      })

    return () => { isMounted = false }
  }, [activePage, authUser])

  async function authenticate(values, isSignup) {
    const result = await apiRequest(
      isSignup ? '/auth/signup' : '/auth/login',
      { method: 'POST', body: JSON.stringify(values) },
      null,
    )
    localStorage.setItem('forma_auth_token', result.token)
    setAuthUser(result.user)
  }

  function signOut() {
    localStorage.removeItem('forma_auth_token')
    setAuthUser(null)
    setActivePage('Overview')
    setIsLoading(true)
    setUsers([])
    setTransactions([])
  }

  const filteredTransactions = useMemo(() => transactions.filter((transaction) => (
    `${transaction.name} ${transaction.email} ${transaction.product} ${transaction.status}`.toLowerCase().includes(search.toLowerCase())
  )), [search, transactions])

  async function saveTransaction(values) {
    setIsSaving(true)
    setRequestError('')
    try {
      const saved = await apiRequest(
        editingTransaction ? `/transactions/${editingTransaction._id}` : '/transactions',
        {
          method: editingTransaction ? 'PUT' : 'POST',
          body: JSON.stringify(values),
        },
      )
      setTransactions((current) => editingTransaction
        ? current.map((item) => item._id === saved._id ? saved : item)
        : [saved, ...current])
      setIsDialogOpen(false)
      setEditingTransaction(null)
    } catch (error) {
      setRequestError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function deleteTransaction(transaction) {
    if (!window.confirm(`Delete the transaction for ${transaction.name}?`)) return

    setDeletingId(transaction._id)
    setRequestError('')
    try {
      await apiRequest(`/transactions/${transaction._id}`, { method: 'DELETE' })
      setTransactions((current) => current.filter((item) => item._id !== transaction._id))
    } catch (error) {
      setRequestError(error.message)
    } finally {
      setDeletingId(null)
    }
  }

  async function saveUser(values) {
    setIsSavingUser(true)
    setUserError('')
    try {
      const saved = await apiRequest(
        editingUser ? `/users/${editingUser._id}` : '/users',
        {
          method: editingUser ? 'PUT' : 'POST',
          body: JSON.stringify(values),
        },
      )
      setUsers((current) => editingUser
        ? current.map((item) => item._id === saved._id ? saved : item)
        : [saved, ...current])
      setIsUserDialogOpen(false)
      setEditingUser(null)
    } catch (error) {
      setUserError(error.message)
    } finally {
      setIsSavingUser(false)
    }
  }

  async function deleteUser(user) {
    if (!window.confirm(`Delete ${user.name} from the users database?`)) return

    setDeletingUserId(user._id)
    setUserError('')
    try {
      await apiRequest(`/users/${user._id}`, { method: 'DELETE' })
      setUsers((current) => current.filter((item) => item._id !== user._id))
    } catch (error) {
      setUserError(error.message)
    } finally {
      setDeletingUserId(null)
    }
  }

  function formatAmount(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(`${date}T00:00:00Z`))
  }

  if (isAuthLoading) {
    return <main className="auth-loading" aria-label="Checking your sign-in"><span className="brand-mark">f.</span></main>
  }

  if (!authUser) {
    return <AuthPage onAuthenticate={authenticate} />
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" onClick={() => setActivePage('Overview')} aria-label="Forma home">
          <span className="brand-mark">f.</span>
          <span className="brand-name">forma<span className="brand-period">.</span></span>
        </a>

        <div className="workspace-switcher">
          <div className="workspace-avatar">S</div>
          <div className="workspace-copy"><strong>Studio North</strong><span>Pro workspace</span></div>
          <span className="switcher-caret">⌄</span>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              className={`nav-item ${activePage === item.label ? 'is-active' : ''}`}
              key={item.label}
              onClick={() => {
                setActivePage(item.label)
                if (item.label === 'Customers') {
                  setIsUsersLoading(true)
                  setUserError('')
                }
              }}
              type="button"
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.count && <span className="nav-count">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="nav-label">PREFERENCES</div>
          <button className="nav-item" type="button" onClick={() => setActivePage('Settings')}><Icon name="settings" size={19} /><span>Settings</span></button>
          <button className="nav-item" type="button" onClick={() => setActivePage('Help center')}><Icon name="help" size={19} /><span>Help center</span></button>
          <div className="sidebar-divider" />
          <button className="profile-button" type="button" onClick={signOut} aria-label={`Sign out ${authUser.name}`}>
            <div className="profile-avatar">{authUser.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div>
            <span className="profile-copy"><strong>{authUser.name}</strong><span>{authUser.email}</span></span>
            <Icon name="logout" size={17} />
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={15} /><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={18} />
              <input aria-label={activePage === 'Customers' ? 'Search users' : 'Search transactions'} placeholder={activePage === 'Customers' ? 'Search users...' : 'Search anything...'} value={search} onChange={(event) => setSearch(event.target.value)} />
              <kbd>⌘ K</kbd>
            </label>
            <button className={`icon-button notification-button ${notice ? 'has-notice' : ''}`} type="button" aria-label="Toggle notifications" aria-pressed={notice} onClick={() => setNotice(!notice)}>
              <Icon name="bell" size={19} />
              <span className="notification-dot" />
            </button>
            <div className="top-avatar" aria-label={`${authUser.name} account`}>
              {authUser.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="content">
          {activePage === 'Customers' ? (
            <UsersPage
              users={users}
              loading={isUsersLoading}
              error={userError}
              search={search}
              onAdd={() => { setUserError(''); setEditingUser(null); setIsUserDialogOpen(true) }}
              onEdit={(user) => { setUserError(''); setEditingUser(user); setIsUserDialogOpen(true) }}
              onDelete={deleteUser}
              deletingId={deletingUserId}
            />
          ) : (
          <>
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span className="live-dot" /> MONDAY, JUNE 30, 2025</div>
              <h1>{activePage === 'Overview' ? `Good morning, ${authUser.name.split(/\s+/)[0]}` : activePage}</h1>
              <p>Here&apos;s what&apos;s happening with your store today.</p>
            </div>
            <div className="heading-actions">
              <button className="button button-secondary" type="button"><Icon name="calendar" size={17} /> Jun 1 – Jun 30, 2025</button>
              <button className="button button-primary" type="button" onClick={() => { setRequestError(''); setEditingTransaction(null); setIsDialogOpen(true) }}><Icon name="plus" size={17} /> Add transaction</button>
              <button className="button button-primary" type="button"><Icon name="download" size={17} /> Export report</button>
            </div>
          </section>

          <section className="metric-grid" aria-label="Key metrics">
            <article className="metric-card">
              <div className="metric-top"><span>Total revenue</span><span className="metric-icon"><Icon name="receipt" size={18} /></span></div>
              <div className="metric-value">$84,254<span className="metric-cents">.00</span></div>
              <div className="metric-foot"><span className="trend positive"><Icon name="arrowUp" size={14} /> 12.8%</span><span>vs. last month</span><span className="metric-period">Jun 1 – 30</span></div>
              <div className="mini-bars bars-revenue"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Total orders</span><span className="metric-icon"><Icon name="box" size={18} /></span></div>
              <div className="metric-value">2,420</div>
              <div className="metric-foot"><span className="trend positive"><Icon name="arrowUp" size={14} /> 8.2%</span><span>vs. last month</span><span className="metric-period">Jun 1 – 30</span></div>
              <div className="mini-bars bars-orders"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>New customers</span><span className="metric-icon"><Icon name="users" size={18} /></span></div>
              <div className="metric-value">1,184</div>
              <div className="metric-foot"><span className="trend positive"><Icon name="arrowUp" size={14} /> 6.4%</span><span>vs. last month</span><span className="metric-period">Jun 1 – 30</span></div>
              <div className="mini-bars bars-customers"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Conversion rate</span><span className="metric-icon"><Icon name="chart" size={18} /></span></div>
              <div className="metric-value">3.24<span className="metric-cents">%</span></div>
              <div className="metric-foot"><span className="trend negative"><Icon name="arrowDown" size={14} /> 0.4%</span><span>vs. last month</span><span className="metric-period">Jun 1 – 30</span></div>
              <div className="mini-bars bars-conversion"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
          </section>

          <section className="overview-grid">
            <article className="panel revenue-panel">
              <div className="panel-heading">
                <div><h2>Revenue over time</h2><p>Track your store&apos;s performance</p></div>
                <label className="select-wrap">
                  <span className="sr-only">Chart time period</span>
                  <select value={period} onChange={(event) => setPeriod(event.target.value)}>
                    {Object.keys(periods).map((range) => <option key={range}>{range}</option>)}
                  </select>
                </label>
              </div>
              <div className="chart-summary"><strong>{currentPeriod.total}</strong><span className="trend positive"><Icon name="arrowUp" size={14} /> 12.8%</span><span className="chart-comparison">compared to previous period</span></div>
              <div className="chart-wrap">
                <div className="chart-y-labels"><span>$30k</span><span>$20k</span><span>$10k</span><span>$0</span></div>
                <div className="chart-plot">
                  <div className="chart-grid-lines"><i /><i /><i /><i /></div>
                  <svg className="revenue-chart" viewBox="0 0 396 150" preserveAspectRatio="none" role="img" aria-label={`Revenue chart for the last ${period}`}>
                    <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#111111" stopOpacity=".13" /><stop offset="100%" stopColor="#111111" stopOpacity="0" /></linearGradient></defs>
                    <polygon points={`0,150 ${currentPeriod.points} 396,150`} fill="url(#chartFill)" />
                    <polyline points={currentPeriod.points} fill="none" stroke="#151515" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                    <circle cx="396" cy={currentPeriod.points.split(' ').pop().split(',')[1]} r="4" fill="#111" stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <div className="chart-x-labels">{currentPeriod.labels.map((label) => <span key={label}>{label}</span>)}</div>
                </div>
              </div>
              <div className="chart-legend"><span className="legend-key" /> This period <span className="legend-key legend-muted" /> Previous period</div>
            </article>

            <article className="panel channels-panel">
              <div className="panel-heading">
                <div><h2>Sales by channel</h2><p>Where your sales come from</p></div>
                <button className="subtle-icon-button" type="button" aria-label="More channel options"><Icon name="more" size={19} /></button>
              </div>
              <div className="channel-total"><strong>$84,254</strong><span>total revenue</span></div>
              <div className="channel-chart" aria-label="Sales by channel chart">
                <div className="donut-chart"><div className="donut-center"><strong>2,420</strong><span>orders</span></div></div>
              </div>
              <div className="channel-list">
                <div className="channel-row"><span className="channel-name"><i className="channel-dot dot-dark" /> Online store</span><strong>$48,240</strong><span>57.3%</span></div>
                <div className="channel-row"><span className="channel-name"><i className="channel-dot dot-mid" /> Direct</span><strong>$22,680</strong><span>26.9%</span></div>
                <div className="channel-row"><span className="channel-name"><i className="channel-dot dot-light" /> Social</span><strong>$13,334</strong><span>15.8%</span></div>
              </div>
            </article>
          </section>

          <section className="panel transactions-panel">
            <div className="panel-heading transactions-heading">
              <div><h2>Recent transactions</h2><p>Changes are stored in your database</p></div>
              <button className="button button-secondary view-all-button" type="button" onClick={() => setActivePage('Transactions')}>View all <Icon name="chevron" size={15} /></button>
            </div>
            {requestError && <p className="api-error" role="alert">{requestError}</p>}
            <div className="table-scroll">
              <table>
                <thead><tr><th>Customer</th><th>Product</th><th>Date</th><th>Amount</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {isLoading && <tr><td className="empty-state" colSpan="6">Loading transactions...</td></tr>}
                  {!isLoading && filteredTransactions.map((transaction) => (
                    <tr key={transaction._id}>
                      <td><div className="customer-cell"><span className="customer-avatar">{transaction.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span><span><strong>{transaction.name}</strong><small>{transaction.email}</small></span></div></td>
                      <td>{transaction.product}</td><td>{formatDate(transaction.date)}</td><td className="amount-cell">{formatAmount(transaction.amount)}</td>
                      <td><span className={`status-badge status-${transaction.status.toLowerCase()}`}><i />{transaction.status}</span></td>
                      <td><div className="row-actions">
                        <button className="subtle-icon-button row-more" type="button" aria-label={`Edit transaction for ${transaction.name}`} onClick={() => { setRequestError(''); setEditingTransaction(transaction); setIsDialogOpen(true) }}><Icon name="edit" size={16} /></button>
                        <button className="subtle-icon-button row-more delete-action" type="button" aria-label={`Delete transaction for ${transaction.name}`} disabled={deletingId === transaction._id} onClick={() => deleteTransaction(transaction)}><Icon name="trash" size={16} /></button>
                      </div></td>
                    </tr>
                  ))}
                  {!isLoading && filteredTransactions.length === 0 && (
                    <tr><td className="empty-state" colSpan="6">
                      {requestError ? 'Transactions could not be loaded.' : search ? `No transactions match “${search}”.` : 'No transactions yet. Add one to get started.'}
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
          <footer className="page-footer"><span>© 2025 Forma Inc.</span><span>All systems operational <i /></span></footer>
          </>
          )}
        </div>
      </main>
      {isDialogOpen && <TransactionForm transaction={editingTransaction} saving={isSaving} error={requestError} onClose={() => { setIsDialogOpen(false); setEditingTransaction(null); setRequestError('') }} onSave={saveTransaction} />}
      {isUserDialogOpen && <UserForm user={editingUser} saving={isSavingUser} error={userError} onClose={() => { setIsUserDialogOpen(false); setEditingUser(null); setUserError('') }} onSave={saveUser} />}
    </div>
  )
}

export default App
