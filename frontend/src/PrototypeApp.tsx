import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Activity, ArrowRight, ArrowUpRight, Bell, Boxes, Check,
  ChevronDown, CircleHelp, ClipboardList, Clock3, FileBarChart2, Filter,
  LayoutDashboard, MapPin, Package, Plus, Search, Settings, ShieldCheck,
  Menu, PanelLeftClose, PanelLeftOpen, ShoppingBag, SlidersHorizontal, Truck, Users, Warehouse, X, Zap
} from 'lucide-react'
import { z } from 'zod'
import { prototypeCategories, prototypeProducts } from './prototype/prototypeCatalog'
import type { PrototypeProduct } from './prototype/prototypeCatalog'
import './prototype/prototype.css'

type DemoRole = 'buyer' | 'operator' | 'admin' | 'deliverer'
type Screen = 'home' | 'store' | 'login' | 'register' | 'workspace'
type Tab = 'overview' | 'orders' | 'inventory' | 'network' | 'alerts' | 'deliveries' | 'reports' | 'team' | 'activity' | 'account'

type DemoOrder = {
  id: string
  customer: string
  email: string
  city: string
  total: number
  status: string
  hub: string
  placed: string
  items: number
}

const roleNames: Record<DemoRole, string> = {
  buyer: 'Buyer',
  operator: 'Operations team',
  admin: 'Administrator',
  deliverer: 'Deliverer'
}
const roleEmails: Record<DemoRole, string> = {
  buyer: 'buyer@velosupply.demo',
  operator: 'operator@velosupply.demo',
  admin: 'admin@velosupply.demo',
  deliverer: 'deliverer@velosupply.demo'
}
const roleDescriptions: Record<DemoRole, string> = {
  buyer: 'Browse the catalogue, place sample orders and follow fulfilment.',
  operator: 'Coordinate stock, hubs, purchase orders and deliveries.',
  admin: 'Review workspace access, catalogue activity and operational controls.',
  deliverer: 'View assigned demo deliveries and record a simulated outcome.'
}
const roleTabs: Record<DemoRole, Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }>> = {
  buyer: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'My orders', icon: ClipboardList },
    { id: 'account', label: 'Account', icon: Users }
  ],
  operator: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'network', label: 'Network map', icon: Warehouse },
    { id: 'alerts', label: 'Stock alerts', icon: Bell },
    { id: 'deliveries', label: 'Deliveries', icon: Truck },
    { id: 'reports', label: 'Reports', icon: FileBarChart2 },
    { id: 'activity', label: 'Activity', icon: Activity }
  ],
  admin: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'network', label: 'Network map', icon: Warehouse },
    { id: 'alerts', label: 'Stock alerts', icon: Bell },
    { id: 'deliveries', label: 'Deliveries', icon: Truck },
    { id: 'reports', label: 'Reports', icon: FileBarChart2 },
    { id: 'team', label: 'Team & access', icon: Users },
    { id: 'activity', label: 'Audit activity', icon: Activity },
    { id: 'account', label: 'Workspace settings', icon: Settings }
  ],
  deliverer: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'deliveries', label: 'My deliveries', icon: Truck },
    { id: 'account', label: 'Account', icon: Users }
  ]
}
const hubs = [
  { code: 'HUB-KHI', city: 'Karachi', name: 'Karachi pilot hub', units: 1280, capacity: 72, status: 'Proposed / unverified' },
  { code: 'HUB-LHE', city: 'Lahore', name: 'Lahore demo hub', units: 940, capacity: 61, status: 'Demo fixture' },
  { code: 'HUB-ISB', city: 'Islamabad', name: 'Islamabad demo hub', units: 780, capacity: 48, status: 'Demo fixture' },
  { code: 'HUB-FSD', city: 'Faisalabad', name: 'Faisalabad demo hub', units: 610, capacity: 54, status: 'Demo fixture' },
  { code: 'HUB-PEW', city: 'Peshawar', name: 'Peshawar demo hub', units: 430, capacity: 37, status: 'Demo fixture' },
  { code: 'HUB-UET', city: 'Quetta', name: 'Quetta demo hub', units: 290, capacity: 31, status: 'Demo fixture' }
]
const seedOrders: DemoOrder[] = Array.from({ length: 18 }, (_, i) => ({
  id: 'VS-' + String(4800 + i),
  customer: ['Ayesha Khan', 'Hamza Malik', 'Sara Ahmed', 'Bilal Hussain', 'Noor Ali', 'Omar Siddiqui'][i % 6],
  email: i % 3 === 0 ? 'buyer@velosupply.demo' : 'sample' + (i + 1) + '@example.demo',
  city: ['Karachi', 'Lahore', 'Islamabad', 'Faisalabad', 'Peshawar', 'Quetta'][i % 6],
  total: 6800 + ((i * 17391) % 280000),
  status: ['Delivered · simulated', 'In transit · simulated', 'Processing · simulated', 'Ready to dispatch · simulated'][i % 4],
  hub: hubs[i % hubs.length].code,
  placed: ['Today', 'Yesterday', '30 Nov', '29 Nov', '28 Nov'][i % 5],
  items: 1 + (i % 5)
}))
const demoTeam = Array.from({ length: 26 }, (_, i) => ({
  name: ['Haseeb Malik', 'Ayesha Khan', 'Hamza Malik', 'Sara Ahmed', 'Bilal Hussain', 'Noor Ali', 'Omar Siddiqui', 'Mariam Raza'][i % 8] + (i > 7 ? ' ' + (Math.floor(i / 8) + 1) : ''),
  email: (['haseeb', 'ayesha', 'hamza', 'sara', 'bilal', 'noor', 'omar', 'mariam'][i % 8]) + (i > 7 ? (i + 1) : '') + '@velosupply.demo',
  role: (i === 0 ? 'admin' : i < 6 ? 'operator' : i === 6 ? 'deliverer' : 'buyer') as DemoRole,
  state: i % 7 === 0 ? 'Invitation pending' : 'Active · demo'
}))
const activityRows = [
  ['10:42', 'Order VS-4817 moved to dispatch queue', 'Orders'],
  ['10:18', 'Stock cover warning created for 3 sample SKUs', 'Inventory'],
  ['09:54', 'Demo hub capacity snapshot refreshed', 'Network'],
  ['09:22', 'Purchase order PO-204 created as draft', 'Procurement'],
  ['Yesterday', 'Buyer account registered in local session', 'Access']
]
const productPrice = (value: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(value)
const count = (value: number) => Math.round(value).toLocaleString('en-PK')
const titleCase = (value: string) => value.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter any demo password to continue')
})
const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters'),
  role: z.enum(['buyer', 'operator', 'admin', 'deliverer']),
  invite: z.string().optional()
}).superRefine((value, context) => {
  if (value.role !== 'buyer' && value.invite !== 'DEMO-STAFF-ACCESS') {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['invite'], message: 'Use the displayed prototype access key' })
  }
})
const checkoutSchema = z.object({
  name: z.string().trim().min(2, 'Enter the recipient name'),
  email: z.string().trim().email('Enter a valid email address'),
  city: z.string().min(2, 'Choose a delivery city'),
  payment: z.enum(['COD', 'JAZZCASH', 'EASYPAISA', 'RAAST', 'CARD'])
})

function Brand() {
  return <span className="vp-brand"><span className="vp-brand-mark">V</span><span>velo<span className="vp-brand-light">supply</span><small>AI · PAKISTAN</small></span></span>
}

function Status({ children, tone = 'neutral' }: { children: string; tone?: 'neutral' | 'good' | 'warn' | 'bad' }) {
  return <span className={'vp-status vp-status-' + tone}><i />{children}</span>
}

function ProductPhoto({ product, className = '', alt }: { product: PrototypeProduct; className?: string; alt?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className={'vp-product-photo-fallback ' + className} role="img" aria-label={alt || product.name}>
    <span><Package size={25} strokeWidth={1.4} /></span><small>{titleCase(product.category)}</small>
  </div>
  return <img className={className} src={product.imageUrl} alt={alt ?? product.name} loading="lazy" decoding="async" onError={() => setFailed(true)} />
}

function ProductCard({ product, onAdd, onOpen }: { product: PrototypeProduct; onAdd: (product: PrototypeProduct) => void; onOpen: (product: PrototypeProduct) => void }) {
  return <article className="vp-product-card">
    <button className="vp-product-image" onClick={() => onOpen(product)} aria-label={'View ' + product.name}>
      <ProductPhoto product={product} className="vp-product-image-photo" />
      {product.featured && <span className="vp-featured">FEATURED</span>}
    </button>
    <div className="vp-product-meta"><span>{titleCase(product.category)}</span><span>★ {product.rating.toFixed(1)}</span></div>
    <button className="vp-product-title" onClick={() => onOpen(product)}>{product.name}</button>
    <div className="vp-product-bottom"><div><strong>{productPrice(product.pricePkr)}</strong><small>{product.stock > 0 ? count(product.stock) + ' sample units' : 'Sample stockout'}</small></div><button className="vp-add" onClick={() => onAdd(product)} aria-label="Add to cart"><Plus size={17} /></button></div>
  </article>
}

function Metric({ label, value, note, trend, icon: Icon }: { label: string; value: string; note: string; trend?: string; icon: typeof Package }) {
  return <article className="vp-metric"><span className="vp-metric-icon"><Icon size={18} /></span><span className="vp-metric-label">{label}</span><strong>{value}</strong><small>{trend && <b>{trend}</b>} {note}</small></article>
}

function OrderRow({ order }: { order: DemoOrder }) {
  const tone = order.status.startsWith('Delivered') ? 'good' : order.status.startsWith('Placed') ? 'warn' : 'neutral'
  return <div className="vp-order-row">
    <span><strong>{order.id}</strong><small>{order.placed}</small></span>
    <span><strong>{order.customer}</strong><small>{order.items} line items</small></span>
    <span><strong>{order.city}</strong><small>{order.hub}</small></span>
    <Status tone={tone}>{order.status}</Status>
  </div>
}

export function PrototypeApp() {
  const [screen, setScreen] = useState<Screen>('home')
  const [role, setRole] = useState<DemoRole>('buyer')
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [displayName, setDisplayName] = useState('Demo buyer')
  const [email, setEmail] = useState(roleEmails.buyer)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [visibleCount, setVisibleCount] = useState(24)
  const [cart, setCart] = useState<Array<{ product: PrototypeProduct; quantity: number }>>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<PrototypeProduct | null>(null)
  const [orders, setOrders] = useState<DemoOrder[]>(seedOrders)
  const [stockOverrides, setStockOverrides] = useState<Record<string, number>>({})
  const [poCount, setPoCount] = useState(8)
  const [notice, setNotice] = useState('')
  const [authEmail, setAuthEmail] = useState(roleEmails.buyer)
  const [authPassword, setAuthPassword] = useState('demo12345')
  const [registerName, setRegisterName] = useState('')
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  const [invite, setInvite] = useState('')
  const [formError, setFormError] = useState('')
  const [checkoutName, setCheckoutName] = useState('Demo buyer')
  const [checkoutEmail, setCheckoutEmail] = useState(roleEmails.buyer)
  const [checkoutCity, setCheckoutCity] = useState('Karachi')
  const [checkoutPayment, setCheckoutPayment] = useState<'COD' | 'JAZZCASH' | 'EASYPAISA' | 'RAAST' | 'CARD'>('COD')
  const [checkoutDone, setCheckoutDone] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const filteredProducts = useMemo(() => {
    const match = prototypeProducts.filter((product) => {
      const text = (product.name + ' ' + product.sku + ' ' + product.brand + ' ' + product.description).toLowerCase()
      return (category === 'all' || product.category === category)
        && (!inStockOnly || product.stock > 0)
        && text.includes(query.trim().toLowerCase())
    })
    match.sort((a, b) => sort === 'price-low' ? a.pricePkr - b.pricePkr : sort === 'price-high' ? b.pricePkr - a.pricePkr : sort === 'rating' ? b.rating - a.rating : Number(b.featured) - Number(a.featured))
    return match
  }, [category, inStockOnly, query, sort])

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  const cartTotal = cart.reduce((sum, line) => sum + line.product.pricePkr * line.quantity, 0)
  const allOrdersTotal = orders.reduce((sum, order) => sum + order.total, 0)
  const pendingOrders = orders.filter((order) => !order.status.startsWith('Delivered')).length
  const currentTabs = roleTabs[role]

  const addToCart = (product: PrototypeProduct) => {
    if (product.stock <= 0) { setNotice('This sample item is marked out of stock.'); return }
    setCart((existing) => {
      const found = existing.find((line) => line.product.id === product.id)
      if (found) return existing.map((line) => line.product.id === product.id ? { ...line, quantity: Math.min(9, line.quantity + 1) } : line)
      return [...existing, { product, quantity: 1 }]
    })
    setNotice(product.name + ' added to your demo cart.')
  }
  const changeQuantity = (id: string, quantity: number) => {
    setCart((existing) => quantity <= 0 ? existing.filter((line) => line.product.id !== id) : existing.map((line) => line.product.id === id ? { ...line, quantity: Math.min(9, quantity) } : line))
  }
  const enterWorkspace = (nextRole: DemoRole, nextEmail?: string, nextName?: string) => {
    setRole(nextRole)
    setEmail(nextEmail || roleEmails[nextRole])
    setDisplayName(nextName || (nextRole === 'admin' ? 'Workspace administrator' : nextRole === 'operator' ? 'Operations lead' : nextRole === 'deliverer' ? 'Demo deliverer' : 'Demo buyer'))
    setActiveTab('overview')
    setScreen('workspace')
    setFormError('')
    setNotice('Prototype session started. No account or server was contacted.')
  }
  const handleLogin = (event: FormEvent) => {
    event.preventDefault()
    const parsed = loginSchema.safeParse({ email: authEmail, password: authPassword })
    if (!parsed.success) { setFormError(parsed.error.issues[0]?.message || 'Check your details'); return }
    enterWorkspace(role, parsed.data.email, parsed.data.email.split('@')[0].replace(/[._-]/g, ' '))
  }
  const handleRegister = (event: FormEvent) => {
    event.preventDefault()
    const parsed = registerSchema.safeParse({ name: registerName, email: registerEmail, password: registerPassword, role, invite })
    if (!parsed.success) { setFormError(parsed.error.issues[0]?.message || 'Check your details'); return }
    enterWorkspace(parsed.data.role, parsed.data.email, parsed.data.name)
  }
  const handleCheckout = (event: FormEvent) => {
    event.preventDefault()
    const parsed = checkoutSchema.safeParse({ name: checkoutName, email: checkoutEmail, city: checkoutCity, payment: checkoutPayment })
    if (!parsed.success) { setFormError(parsed.error.issues[0]?.message || 'Check the delivery details'); return }
    const newOrder: DemoOrder = {
      id: 'VS-DEMO-' + String(orders.length + 501).padStart(4, '0'),
      customer: parsed.data.name,
      email: parsed.data.email,
      city: parsed.data.city,
      total: cartTotal,
      status: 'Placed · simulated',
      hub: parsed.data.city === 'Karachi' ? 'HUB-KHI' : hubs.find((hub) => hub.city === parsed.data.city)?.code || 'HUB-LHE',
      placed: 'Just now',
      items: cartCount
    }
    setOrders((existing) => [newOrder, ...existing])
    setCart([])
    setCheckoutDone(true)
    setCheckoutName(parsed.data.name)
    setCheckoutEmail(parsed.data.email)
    setEmail(parsed.data.email)
    setFormError('')
    setNotice('Demo order created. No payment, stock reservation or courier booking took place.')
  }
  const updateOrder = (id: string, status: string) => {
    setOrders((existing) => existing.map((order) => order.id === id ? { ...order, status } : order))
    setNotice(id + ' updated in this browser session only.')
  }
  const adjustStock = (id: string, delta: number) => {
    const product = prototypeProducts.find((item) => item.id === id)
    const current = stockOverrides[id] ?? product?.stock ?? 0
    setStockOverrides((existing) => ({ ...existing, [id]: Math.max(0, current + delta) }))
    setNotice('Sample quantity changed in memory only. It will reset when you refresh.')
  }
  const createDraftPo = () => {
    setPoCount((value) => value + 1)
    setNotice('Draft purchase order PO-' + String(200 + poCount) + ' created in the demo workspace only.')
  }
  const categories = ['all', ...prototypeCategories]
  const shownProducts = filteredProducts.slice(0, visibleCount)

  const openStore = () => { setScreen('store'); setVisibleCount(24); setNotice('') }
  const openRoleLogin = (nextRole: DemoRole) => {
    setRole(nextRole)
    setAuthEmail(roleEmails[nextRole])
    setAuthPassword('demo12345')
    setFormError('')
    setScreen('login')
  }
  const logout = () => {
    setScreen('home')
    setActiveTab('overview')
    setNotice('Demo session ended. All changes will reset when this page is refreshed.')
  }

  const renderHome = () => <main>
    <section className="vp-hero vp-wrap">
      <div className="vp-hero-copy">
        <span className="vp-kicker"><i /> KARACHI-FIRST · SUPPLY NETWORK PROTOTYPE</span>
        <h1>Move every order with <em>more clarity.</em></h1>
        <p>One connected workspace for hardware buying, inventory teams and delivery operations. Explore a complete sample catalogue and test every role without connecting a backend.</p>
        <div className="vp-actions"><button className="vp-button vp-button-primary" onClick={openStore}>Explore 500+ products <ArrowRight size={16} /></button><button className="vp-button vp-button-outline" onClick={() => setScreen('login')}>Open demo workspace</button></div>
        <div className="vp-proof"><span><Check size={14} /> No database connection</span><span><Check size={14} /> No real payments</span><span><Check size={14} /> Session-only demo data</span></div>
      </div>
      <div className="vp-hero-art">
        <div className="vp-art-main"><img src="/images/landing/showcase/strip-04.jpg" alt="Sample warehouse operations" /><span className="vp-art-caption">WAREHOUSE OPERATIONS <b>01 / 06</b></span></div>
        <div className="vp-art-small vp-art-top"><img src="/images/landing/categories/cat-electronics.jpg" alt="Electronics category" /><span>COMMERCE</span></div>
        <div className="vp-art-small vp-art-bottom"><img src="/images/landing/categories/cat-logistics.jpg" alt="Logistics category" /><span>FULFILMENT</span></div>
        <div className="vp-art-stamp"><strong>500+</strong><small>sample products</small></div>
      </div>
    </section>
    <section className="vp-stats vp-wrap">
      <div><strong>500+</strong><span>catalogue listings</span></div><div><strong>24</strong><span>product categories</span></div><div><strong>6</strong><span>sample hub locations</span></div><div><strong>4</strong><span>testable workspace roles</span></div>
    </section>
    <section className="vp-section vp-wrap">
      <div className="vp-section-head"><div><span className="vp-eyebrow">ONE WORKSPACE · FOUR PERSPECTIVES</span><h2>Designed around the people who move products.</h2></div><button className="vp-text-link" onClick={() => setScreen('login')}>Try each role <ArrowRight size={15} /></button></div>
      <div className="vp-role-grid">
        {(['buyer','operator','deliverer','admin'] as DemoRole[]).map((item) => <button className="vp-role-card" key={item} onClick={() => openRoleLogin(item)}>
          <span className="vp-role-icon">{item === 'buyer' ? <ShoppingBag /> : item === 'operator' ? <Boxes /> : item === 'deliverer' ? <Truck /> : <ShieldCheck />}</span>
          <span className="vp-eyebrow">{roleNames[item]}</span><strong>{item === 'buyer' ? 'Find and follow' : item === 'operator' ? 'Coordinate the flow' : item === 'deliverer' ? 'Complete deliveries' : 'Govern the workspace'}</strong><small>{roleDescriptions[item]}</small><span className="vp-role-link">Enter demo <ArrowUpRight size={14} /></span>
        </button>)}
      </div>
    </section>
    <section className="vp-section vp-section-soft">
      <div className="vp-wrap">
        <div className="vp-section-head"><div><span className="vp-eyebrow">A BROAD SAMPLE CATALOGUE</span><h2>From everyday essentials to specialist equipment.</h2><p>Illustrative products across 24 categories. Names, prices, stock and availability are dummy data.</p></div><button className="vp-button vp-button-outline" onClick={openStore}>Browse all products <ArrowRight size={15} /></button></div>
        <div className="vp-category-grid">
          {['smartphones','laptops','furniture','groceries','kitchen-accessories','sports-accessories'].map((cat) => {
            const product = prototypeProducts.find((item) => item.category === cat)
            return <button className="vp-category-card" key={cat} onClick={() => { setCategory(cat); openStore() }}>
              <span>{titleCase(cat)}</span><small>{prototypeProducts.filter((item) => item.category === cat).length} sample items</small>{product && <ProductPhoto product={product} className="vp-category-photo" alt="" />}
            </button>
          })}
        </div>
      </div>
    </section>
    <section className="vp-section vp-wrap">
      <div className="vp-section-head"><div><span className="vp-eyebrow">A FEW PLACES TO START</span><h2>Popular in the demo store.</h2></div><button className="vp-text-link" onClick={openStore}>See all 500+ <ArrowRight size={15} /></button></div>
      <div className="vp-product-grid vp-product-grid-featured">{prototypeProducts.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} onOpen={setSelectedProduct} />)}</div>
    </section>
    <section className="vp-section vp-pilot vp-wrap">
      <div><span className="vp-eyebrow">PILOT BOUNDARY</span><h2>Built to be evaluated before it is connected.</h2><p>The Karachi pilot location is a proposed demo hub, not a verified operating site. Payment, courier, identity and delivery integrations are switched off in this prototype.</p></div>
      <div className="vp-pilot-list"><p><Check size={16} /> Role-based screens and navigation</p><p><Check size={16} /> Searchable product catalogue</p><p><Check size={16} /> Sample order and inventory workflows</p><p><Check size={16} /> Zod validation on demo forms</p><p><X size={16} /> No Atlas writes or external transactions</p></div>
    </section>
  </main>

  const renderStore = () => <main className="vp-wrap vp-store">
    <div className="vp-breadcrumb"><button onClick={() => setScreen('home')}>Home</button><span>/</span><span>Store</span></div>
    <div className="vp-store-heading"><div><span className="vp-eyebrow">DEMO PRODUCT CATALOGUE</span><h1>Explore the catalogue.</h1><p>500 listings · 24 categories · sample PKR prices and inventory.</p></div><button className="vp-button vp-button-outline" onClick={() => setCartOpen(true)}><ShoppingBag size={16} /> Cart ({cartCount})</button></div>
    <div className="vp-store-toolbar">
      <label className="vp-search"><Search size={17} /><input aria-label="Search products" placeholder="Search products, brands or SKU…" value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(24) }} /><kbd>⌘ K</kbd></label>
      <label className="vp-select-label"><SlidersHorizontal size={15} /><select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label>
      <button className={'vp-filter-toggle ' + (inStockOnly ? 'is-on' : '')} onClick={() => setInStockOnly((value) => !value)}><Filter size={15} /> In stock only</button>
    </div>
    <div className="vp-category-pills">{categories.map((cat) => <button key={cat} className={'vp-chip ' + (category === cat ? 'is-active' : '')} onClick={() => { setCategory(cat); setVisibleCount(24) }}>{cat === 'all' ? 'All products' : titleCase(cat)}</button>)}</div>
    <div className="vp-results-row"><span><strong>{count(filteredProducts.length)}</strong> matching products</span><span>Showing {Math.min(visibleCount, filteredProducts.length)} of {filteredProducts.length}</span></div>
    {shownProducts.length ? <div className="vp-product-grid">{shownProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} onOpen={setSelectedProduct} />)}</div> : <div className="vp-empty"><Search size={28} /><strong>No products found</strong><p>Try a different search term or category.</p><button className="vp-button vp-button-outline" onClick={() => { setQuery(''); setCategory('all'); setInStockOnly(false) }}>Clear filters</button></div>}
    {visibleCount < filteredProducts.length && <div className="vp-load-more"><button className="vp-button vp-button-outline" onClick={() => setVisibleCount((value) => value + 24)}>Load 24 more products <ChevronDown size={15} /></button></div>}
    <p className="vp-data-note">Sample catalogue sourced from DummyJSON's MIT-licensed demo dataset. Images load from its public image CDN and need an internet connection. Local product prices and stock are generated for this prototype only.</p>
  </main>

  const renderAuth = () => <main className="vp-auth-shell">
    <section className="vp-auth-aside"><Brand /><span className="vp-eyebrow">VELO SUPPLY · PROTOTYPE ACCESS</span><h1>Test the whole workflow, without touching live services.</h1><p>Choose a role to explore its own navigation and dashboard. Every sign-in here is local to this browser session.</p><div className="vp-auth-stats"><div><strong>4</strong><span>roles</span></div><div><strong>500+</strong><span>products</span></div><div><strong>0</strong><span>backend calls</span></div></div></section>
    <section className="vp-auth-card">
      <button className="vp-back-link" onClick={() => setScreen('home')}>← Back to home</button>
      <span className="vp-eyebrow">{screen === 'login' ? 'DEMO SIGN IN' : 'NEW DEMO PROFILE'}</span>
      <h2>{screen === 'login' ? 'Choose your workspace.' : 'Create a demo profile.'}</h2>
      <p className="vp-muted">No real account will be created and no password is sent anywhere.</p>
      <div className="vp-role-select">{(['buyer','operator','deliverer','admin'] as DemoRole[]).map((item) => <button type="button" key={item} className={role === item ? 'is-active' : ''} onClick={() => { setRole(item); setAuthEmail(roleEmails[item]); setFormError('') }}>{roleNames[item]}</button>)}</div>
      {screen === 'login' ? <form className="vp-form" onSubmit={handleLogin}>
        <label>Email address<input className="vp-input" type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} /></label>
        <label>Demo password<input className="vp-input" type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} /></label>
        {formError && <p className="vp-form-error">{formError}</p>}
        <button className="vp-button vp-button-primary vp-button-wide">Enter as {roleNames[role]} <ArrowRight size={15} /></button>
        <div className="vp-demo-credentials"><strong>Quick entry</strong><span>Use any email address and any non-empty password.</span><button type="button" onClick={() => enterWorkspace(role)}>Continue with sample {roleNames[role]} <ArrowRight size={14} /></button></div>
      </form> : <form className="vp-form" onSubmit={handleRegister}>
        <label>Full name<input className="vp-input" value={registerName} onChange={(event) => setRegisterName(event.target.value)} placeholder="Your name" /></label>
        <label>Email address<input className="vp-input" type="email" value={registerEmail} onChange={(event) => setRegisterEmail(event.target.value)} placeholder="you@example.com" /></label>
        <label>Demo password<input className="vp-input" type="password" value={registerPassword} onChange={(event) => setRegisterPassword(event.target.value)} placeholder="At least 8 characters" /></label>
        {role !== 'buyer' && <label>Prototype access key<input className="vp-input" value={invite} onChange={(event) => setInvite(event.target.value)} placeholder="DEMO-STAFF-ACCESS" /><small>Demo-only key: <b>DEMO-STAFF-ACCESS</b></small></label>}
        {formError && <p className="vp-form-error">{formError}</p>}
        <button className="vp-button vp-button-primary vp-button-wide">Create demo profile <ArrowRight size={15} /></button>
        <p className="vp-muted vp-tiny">Role checks are simulated. This is not production authentication or invitation security.</p>
      </form>}
      <div className="vp-auth-switch"><span>{screen === 'login' ? 'Need a sample profile?' : 'Already exploring?'}</span><button onClick={() => { setScreen(screen === 'login' ? 'register' : 'login'); setFormError('') }}>{screen === 'login' ? 'Register in demo' : 'Go to demo sign in'}</button></div>
    </section>
  </main>

  const renderOverview = () => <div className="vp-work-content">
    <div className="vp-page-heading"><div><span className="vp-eyebrow">WORKSPACE SNAPSHOT · SIMULATED</span><h1>Good day, {displayName.split(' ')[0]}.</h1><p>{roleDescriptions[role]}</p></div><Status tone="warn">Prototype data</Status></div>
    {role === 'buyer' ? <>
      <div className="vp-metric-grid"><Metric label="My demo orders" value={String(orders.filter((order) => order.email === email).length)} note="session records" icon={ClipboardList} /><Metric label="Cart items" value={String(cartCount)} note="not checked out" icon={ShoppingBag} /><Metric label="Sample products" value="500+" note="available to explore" icon={Package} /><Metric label="Payment status" value="Not connected" note="no charge possible" icon={ShieldCheck} /></div>
      <section className="vp-panel"><div className="vp-panel-head"><div><h3>My recent orders</h3><p>Only sample orders associated with this demo email.</p></div><button className="vp-text-link" onClick={() => setActiveTab('orders')}>View all <ArrowRight size={14} /></button></div>{orders.filter((order) => order.email === email).slice(0,5).map((order) => <OrderRow key={order.id} order={order} />)}{orders.filter((order) => order.email === email).length === 0 && <div className="vp-empty-inline">No orders for this profile yet. Browse the store to create one.</div>}<button className="vp-button vp-button-primary" onClick={openStore}>Browse products <ShoppingBag size={15} /></button></section>
    </> : <>
      <div className="vp-metric-grid"><Metric label="Demo GMV" value={productPrice(allOrdersTotal)} trend="+8.4%" note="synthetic order values" icon={ShoppingBag} /><Metric label="Open orders" value={String(pendingOrders)} note="sample fulfilment queue" icon={ClipboardList} /><Metric label="Available SKUs" value="500" note="24 sample categories" icon={Package} /><Metric label="Hub network" value="6" note="all locations are demo" icon={Warehouse} /></div>
      <div className="vp-overview-grid">
        <section className="vp-panel"><div className="vp-panel-head"><div><h3>Recent orders</h3><p>Generated demonstration transactions</p></div><button className="vp-text-link" onClick={() => setActiveTab('orders')}>Open orders <ArrowRight size={14} /></button></div>{orders.slice(0,6).map((order) => <OrderRow key={order.id} order={order} />)}</section>
        <section className="vp-panel"><div className="vp-panel-head"><div><h3>Hub capacity</h3><p>Sample capacity indicators · not live</p></div><button className="vp-icon-button" onClick={() => setActiveTab('network')}><ArrowUpRight size={16} /></button></div>{hubs.slice(0,5).map((hub) => <div className="vp-hub-line" key={hub.code}><div><strong>{hub.city}</strong><small>{hub.code}</small></div><div className="vp-progress"><i style={{ width: hub.capacity + '%' }} /></div><b>{hub.capacity}%</b></div>)}<p className="vp-inline-note">HUB-KHI is proposed and unverified.</p></section>
      </div>
    </>}
    <section className="vp-panel"><div className="vp-panel-head"><div><h3>Recent activity</h3><p>Local prototype events generated for walkthroughs</p></div><Status tone="neutral">Simulated</Status></div>{activityRows.slice(0,4).map((row) => <div className="vp-activity-row" key={row[0] + row[1]}><span>{row[0]}</span><strong>{row[1]}</strong><small>{row[2]}</small></div>)}</section>
  </div>

  const renderOrders = () => <div className="vp-work-content">
    <div className="vp-page-heading"><div><span className="vp-eyebrow">COMMERCE WORKFLOW</span><h1>{role === 'buyer' ? 'My orders' : 'Order management'}</h1><p>All order values and statuses are generated for this prototype.</p></div><Status tone="warn">No provider connected</Status></div>
    <section className="vp-panel"><div className="vp-panel-head"><div><h3>{role === 'buyer' ? 'Your sample orders' : 'All demo orders'}</h3><p>{orders.length} orders in the current session</p></div><button className="vp-button vp-button-outline" onClick={openStore}>Create sample order</button></div>
      <div className="vp-table-wrap"><table className="vp-table"><thead><tr><th>Order</th><th>Customer</th><th>Destination</th><th>Value</th><th>Status</th>{role !== 'buyer' && <th>Demo action</th>}</tr></thead><tbody>{orders.filter((order) => role !== 'buyer' || order.email === email).map((order) => <tr key={order.id}><td><strong>{order.id}</strong><small>{order.placed}</small></td><td>{order.customer}<small>{order.items} line items</small></td><td>{order.city}<small>{order.hub}</small></td><td>{productPrice(order.total)}</td><td><Status tone={order.status.startsWith('Delivered') ? 'good' : order.status.startsWith('Placed') ? 'warn' : 'neutral'}>{order.status}</Status></td>{role !== 'buyer' && <td><select className="vp-mini-select" value={order.status} onChange={(event) => updateOrder(order.id, event.target.value)}><option>{order.status}</option><option>Processing · simulated</option><option>Ready to dispatch · simulated</option><option>In transit · simulated</option><option>Delivered · simulated</option><option>Cancelled · simulated</option></select></td>}</tr>)}</tbody></table></div>
    </section>
    <p className="vp-data-note">Changing an order here only updates React state in this tab. It does not call a carrier, reserve stock or create a financial transaction.</p>
  </div>

  const renderInventory = () => <div className="vp-work-content">
    <div className="vp-page-heading"><div><span className="vp-eyebrow">STOCK CONTROL · SAMPLE LEDGER</span><h1>Inventory management</h1><p>Review and adjust the local sample quantities.</p></div><button className="vp-button vp-button-primary" onClick={createDraftPo}><Plus size={15} /> Create draft PO</button></div>
    <div className="vp-metric-grid"><Metric label="Total catalog items" value="500" note="sample SKUs" icon={Package} /><Metric label="Draft purchase orders" value={String(poCount)} note="session-only count" icon={ClipboardList} /><Metric label="Sample suppliers" value="5" note="fictional businesses" icon={Users} /><Metric label="Adjustments" value={String(Object.keys(stockOverrides).length)} note="in-memory changes" icon={Activity} /></div>
    <section className="vp-panel"><div className="vp-panel-head"><div><h3>Sample stock levels</h3><p>Top products from the catalogue, with temporary quantity controls.</p></div><Status tone="warn">No stock sync</Status></div><div className="vp-table-wrap"><table className="vp-table"><thead><tr><th>Product</th><th>SKU</th><th>Hub</th><th>On hand</th><th>Status</th><th>Demo adjustment</th></tr></thead><tbody>{prototypeProducts.slice(0,12).map((product) => { const stock=stockOverrides[product.id] ?? product.stock; return <tr key={product.id}><td><div className="vp-table-product"><ProductPhoto product={product} className="vp-table-product-photo" alt="" /><strong>{product.name}</strong></div></td><td>{product.sku}</td><td>{product.hub}</td><td>{stock}</td><td><Status tone={stock < 10 ? 'bad' : stock < 30 ? 'warn' : 'good'}>{stock < 10 ? 'Critical' : stock < 30 ? 'Watch' : 'Sample healthy'}</Status></td><td><div className="vp-stepper"><button onClick={() => adjustStock(product.id,-1)} aria-label="Reduce sample stock">−</button><button onClick={() => adjustStock(product.id,5)}>+5</button></div></td></tr> })}</tbody></table></div></section>
    <p className="vp-data-note">The quantities above are fabricated test values. The movements ledger, MongoDB adapter and API writes are intentionally not running.</p>
  </div>

  const renderNetwork = () => <div className="vp-work-content">
    <div className="vp-page-heading"><div><span className="vp-eyebrow">PAKISTAN NETWORK · DEMO FIXTURE</span><h1>Hub network</h1><p>Six sample locations to exercise routing and capacity screens.</p></div><Status tone="warn">Not a live network</Status></div>
    <div className="vp-network-banner"><div className="vp-map-graphic"><span className="vp-map-line line-one" /><span className="vp-map-line line-two" /><span className="vp-map-line line-three" />{hubs.map((hub,index) => <span className={'vp-map-point point-' + index} key={hub.code}><i />{hub.city}</span>)}</div><div className="vp-network-copy"><span className="vp-eyebrow">KARACHI-FIRST PILOT</span><h2>Designed for a connected fulfilment network.</h2><p>These pins and connecting routes are illustrative only. HUB-KHI is proposed and still needs owner verification before any pilot operation.</p></div></div>
    <div className="vp-hub-grid">{hubs.map((hub) => <article className="vp-panel vp-hub-card" key={hub.code}><div className="vp-hub-card-top"><span className="vp-hub-pin"><MapPin size={16} /></span><Status tone={hub.code === 'HUB-KHI' ? 'warn' : 'neutral'}>{hub.code === 'HUB-KHI' ? 'Proposed' : 'Demo'}</Status></div><h3>{hub.city}</h3><p>{hub.name}</p><div className="vp-hub-stats"><div><strong>{count(hub.units)}</strong><small>sample units</small></div><div><strong>{hub.capacity}%</strong><small>sample capacity</small></div></div><small className="vp-muted">{hub.code} · {hub.status}</small></article>)}</div>
  </div>

  const renderAlerts = () => <div className="vp-work-content">
    <div className="vp-page-heading"><div><span className="vp-eyebrow">REPLENISHMENT VIEW</span><h1>Stock alerts</h1><p>Inventory warnings are calculated from demo fixture quantities only.</p></div><button className="vp-button vp-button-primary" onClick={createDraftPo}><Plus size={15} /> Draft purchase order</button></div>
    <div className="vp-metric-grid"><Metric label="Critical sample SKUs" value="8" note="synthetic threshold" icon={Zap} /><Metric label="Watchlist SKUs" value="19" note="synthetic threshold" icon={Bell} /><Metric label="Draft purchase orders" value={String(poCount)} note="not submitted" icon={ClipboardList} /><Metric label="Supplier feeds" value="0" note="not connected" icon={Users} /></div>
    <div className="vp-alert-list">{prototypeProducts.filter((product) => product.stock < 45).slice(0,14).map((product) => <article className="vp-alert-card" key={product.id}><span className={'vp-alert-mark ' + (product.stock < 12 ? 'critical' : '')}>{product.stock < 12 ? '!' : '·'}</span><div><strong>{product.name}</strong><p>{product.sku} · {titleCase(product.category)} · {product.hub}</p></div><div><strong>{product.stock} units</strong><small>{product.stock < 12 ? 'Critical sample level' : 'Replenishment watch'}</small></div><button className="vp-button vp-button-outline" onClick={createDraftPo}>Draft PO</button></article>)}</div>
    <p className="vp-data-note">Supplier names and availability are fictional. No purchase order is sent to a supplier.</p>
  </div>

  const renderDeliveries = () => <div className="vp-work-content">
    <div className="vp-page-heading"><div><span className="vp-eyebrow">LAST-MILE WORKFLOW</span><h1>{role === 'deliverer' ? 'My assigned deliveries' : 'Delivery operations'}</h1><p>Practice delivery status changes without courier integration.</p></div><Status tone="warn">Manual demo updates</Status></div>
    <div className="vp-metric-grid"><Metric label="Assigned samples" value="12" note="fictional dispatch queue" icon={Truck} /><Metric label="Awaiting handoff" value="5" note="demo status" icon={Clock3} /><Metric label="Delivered in demo" value={String(orders.filter((order) => order.status.startsWith('Delivered')).length)} note="not proof of delivery" icon={Check} /><Metric label="Courier API" value="Offline" note="no credentials configured" icon={ShieldCheck} /></div>
    <section className="vp-panel"><div className="vp-panel-head"><div><h3>Delivery queue</h3><p>Sample orders with client-side status actions</p></div></div>{orders.filter((order) => !order.status.startsWith('Cancelled')).slice(0,12).map((order) => <div className="vp-delivery-row" key={order.id}><span className="vp-delivery-icon"><Truck size={17} /></span><div><strong>{order.id} · {order.customer}</strong><small>{order.city} · {order.hub} · {order.items} items</small></div><Status tone={order.status.startsWith('Delivered') ? 'good' : 'warn'}>{order.status}</Status><button className="vp-button vp-button-outline" onClick={() => updateOrder(order.id, order.status.startsWith('Delivered') ? 'In transit · simulated' : 'Delivered · simulated')}>{order.status.startsWith('Delivered') ? 'Undo demo' : 'Mark delivered'}</button></div>)}</section>
    <p className="vp-data-note">A manual update is not verified delivery or proof of delivery. This demo does not contact TCS or another courier.</p>
  </div>

  const renderReports = () => <div className="vp-work-content">
    <div className="vp-page-heading"><div><span className="vp-eyebrow">OPERATING SUMMARY</span><h1>Reports & performance</h1><p>Example KPI cards for reviewing the proposed dashboard layout.</p></div><Status tone="neutral">Illustrative figures</Status></div>
    <div className="vp-metric-grid"><Metric label="On-time dispatch" value="94.2%" note="synthetic rate" trend="+2.1%" icon={Truck} /><Metric label="Fulfilment health" value="96.8%" note="illustrative score" trend="+0.8%" icon={Check} /><Metric label="Inventory accuracy" value="98.1%" note="not audited" icon={Boxes} /><Metric label="Order value" value={productPrice(allOrdersTotal)} note="demo GMV total" icon={ShoppingBag} /></div>
    <section className="vp-panel"><div className="vp-panel-head"><div><h3>Weekly fulfilment trend</h3><p>Static sample values · not connected to telemetry</p></div></div><div className="vp-bars">{[48,62,57,76,69,88,81,94,73,84,91,78].map((v,i)=><div className="vp-bar-column" key={i}><div className="vp-bar" style={{ height: v + '%' }} /><small>{['M','T','W','T','F','S','S','M','T','W','T','F'][i]}</small></div>)}</div></section>
    <div className="vp-panel vp-note-panel"><ShieldCheck size={18} /><div><strong>Prototype reporting only</strong><p>No SLA, stock accuracy, financial totals or service-level performance is being measured in a real environment.</p></div></div>
  </div>

  const renderTeam = () => <div className="vp-work-content">
    <div className="vp-page-heading"><div><span className="vp-eyebrow">ADMINISTRATION · LOCAL SESSION</span><h1>Team & access</h1><p>26 fictional demo accounts across the workspace roles.</p></div><button className="vp-button vp-button-primary" onClick={() => setNotice('Demo invitation generated: DEMO-TEAM-' + String(1000 + demoTeam.length) + '. This code has no security value.')}>Generate demo invite <Plus size={15} /></button></div>
    <div className="vp-metric-grid"><Metric label="Sample accounts" value="26" note="fictional identities" icon={Users} /><Metric label="Administrators" value="1" note="sample role assignment" icon={ShieldCheck} /><Metric label="Operations" value="5" note="sample role assignment" icon={Boxes} /><Metric label="Deliverers" value="1" note="sample role assignment" icon={Truck} /></div>
    <section className="vp-panel"><div className="vp-panel-head"><div><h3>Workspace members</h3><p>Names and email addresses are synthetic</p></div><Status tone="warn">No identity provider</Status></div><div className="vp-table-wrap"><table className="vp-table"><thead><tr><th>Member</th><th>Role</th><th>Access state</th><th>Demo control</th></tr></thead><tbody>{demoTeam.map((member)=><tr key={member.email}><td><strong>{member.name}</strong><small>{member.email}</small></td><td>{roleNames[member.role]}</td><td><Status tone={member.state.startsWith('Active')?'good':'warn'}>{member.state}</Status></td><td><button className="vp-mini-action" onClick={() => setNotice(member.name + ' profile opened in demo mode.')}>View profile</button></td></tr>)}</tbody></table></div></section>
    <p className="vp-data-note">Invitation generation is a UI demonstration only. No hashes, tokens, users or roles are stored by a backend.</p>
  </div>

  const renderActivity = () => <div className="vp-work-content"><div className="vp-page-heading"><div><span className="vp-eyebrow">WORKSPACE HISTORY</span><h1>Audit activity</h1><p>Sample events to test the activity feed and visual hierarchy.</p></div><Status tone="warn">Not an audit ledger</Status></div><section className="vp-panel">{activityRows.concat(activityRows).map((row,index)=><div className="vp-activity-row vp-activity-detailed" key={row[0]+row[1]+index}><span>{row[0]}</span><div><strong>{row[1]}</strong><small>Actor: {['System demo','Operations sample','Buyer sample'][index%3]} · Source: local UI</small></div><Status tone="neutral">{row[2]}</Status></div>)}</section></div>

  const renderAccount = () => <div className="vp-work-content"><div className="vp-page-heading"><div><span className="vp-eyebrow">PROFILE & SESSION</span><h1>Workspace account</h1><p>Current demo identity and prototype boundaries.</p></div></div><section className="vp-panel vp-account-card"><div className="vp-avatar">{displayName.slice(0,1).toUpperCase()}</div><div><h3>{displayName}</h3><p>{email}</p><Status tone="good">Local demo session</Status></div><div className="vp-account-details"><div><small>Current role</small><strong>{roleNames[role]}</strong></div><div><small>Persistence</small><strong>None · resets on refresh</strong></div><div><small>Connected backend</small><strong>Disabled for this build</strong></div><div><small>External services</small><strong>All switched off</strong></div></div></section><section className="vp-panel vp-note-panel"><CircleHelp size={18}/><div><strong>How to test another role</strong><p>Use the role selector at the top of the workspace. It changes the UI immediately and does not perform a new login.</p></div></section></div>

  const renderWorkspaceContent = () => {
    if (activeTab === 'orders') return renderOrders()
    if (activeTab === 'inventory' && (role === 'admin' || role === 'operator')) return renderInventory()
    if (activeTab === 'network' && (role === 'admin' || role === 'operator')) return renderNetwork()
    if (activeTab === 'alerts' && (role === 'admin' || role === 'operator')) return renderAlerts()
    if (activeTab === 'deliveries' && (role === 'admin' || role === 'operator' || role === 'deliverer')) return renderDeliveries()
    if (activeTab === 'reports' && (role === 'admin' || role === 'operator')) return renderReports()
    if (activeTab === 'team' && role === 'admin') return renderTeam()
    if (activeTab === 'activity' && (role === 'admin' || role === 'operator')) return renderActivity()
    if (activeTab === 'account') return renderAccount()
    return renderOverview()
  }

  const renderWorkspace = () => <main className={'vp-workspace' + (sidebarCollapsed ? ' is-sidebar-collapsed' : '')}>
    {mobileNavOpen && <button className="vp-mobile-nav-backdrop" aria-label="Close workspace navigation" onClick={() => setMobileNavOpen(false)} />}
    <aside className={'vp-sidebar' + (sidebarCollapsed ? ' is-collapsed' : '') + (mobileNavOpen ? ' is-mobile-open' : '')}>
      <div className="vp-sidebar-brand">
        <Brand />
        <button className="vp-sidebar-toggle" title={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'} aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'} onClick={() => setSidebarCollapsed((value) => !value)}>
          {sidebarCollapsed ? <PanelLeftOpen size={17}/> : <PanelLeftClose size={17}/>}
        </button>
      </div>
      <div className="vp-workspace-label">DEMO WORKSPACE</div>
      <nav aria-label="Workspace navigation">{currentTabs.map(({id,label,icon:Icon})=><button key={id} title={sidebarCollapsed ? label : undefined} className={activeTab===id?'is-active':''} onClick={() => { setActiveTab(id); setMobileNavOpen(false) }}><Icon size={17}/><span>{label}</span>{id==='alerts'&&<i className="vp-nav-count">8</i>}</button>)}</nav>
      <div className="vp-sidebar-bottom"><div className="vp-session-card"><span className="vp-session-dot" /><div><strong>Prototype mode</strong><small>Backend disconnected</small></div></div><button className="vp-sidebar-back" onClick={() => { setScreen('home'); setMobileNavOpen(false) }}>← Back to storefront</button></div>
    </aside>
    <section className="vp-work-main">
      <div className="vp-work-topbar">
        <button className="vp-mobile-nav-toggle vp-icon-button" aria-label="Open workspace navigation" onClick={() => setMobileNavOpen(true)}><Menu size={18}/></button>
        <div className="vp-breadcrumb"><span>Workspace</span><span>/</span><strong>{currentTabs.find((tab) => tab.id === activeTab)?.label || 'Overview'}</strong></div>
        <div className="vp-top-actions"><Status tone="warn">DEMO</Status><label className="vp-role-switch"><span>View as</span><select aria-label="Switch demo role" value={role} onChange={(event) => { setRole(event.target.value as DemoRole); setActiveTab('overview'); setEmail(roleEmails[event.target.value as DemoRole]); setNotice('Switched role view. No authentication was performed.') }}>{(['buyer','operator','deliverer','admin'] as DemoRole[]).map((item)=><option value={item} key={item}>{roleNames[item]}</option>)}</select></label><button className="vp-icon-button" aria-label="Return to storefront" onClick={() => setScreen('home')}><ShoppingBag size={17}/></button><button className="vp-icon-button" aria-label="Sign out" onClick={logout}><X size={17}/></button></div>
      </div>
      {renderWorkspaceContent()}
      <footer className="vp-work-footer"><span>VeloSupply AI · Karachi pilot prototype</span><span>All values generated · no live systems connected</span></footer>
    </section>
  </main>

  return <div className="vp">
    {screen !== 'workspace' && <header className={'vp-header vp-header-' + screen}>
      <div className="vp-wrap vp-header-inner">
        <button className="vp-brand-button" onClick={() => setScreen('home')}><Brand /></button>
        {(screen === 'home' || screen === 'store') && <nav className="vp-main-nav" aria-label="Main navigation">
          <button className={screen==='home'?'is-current':''} onClick={() => setScreen('home')}>Overview</button>
          <button className={screen==='store'?'is-current':''} onClick={openStore}>Catalogue</button>
          <button onClick={() => setScreen('login')}>Workspace</button>
        </nav>}
        {(screen === 'home' || screen === 'store') && <div className="vp-header-actions">
          <span className="vp-header-demo"><i /> PROTOTYPE</span>
          <button className="vp-cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={16}/><span>Cart</span><b>{cartCount}</b></button>
          <button className="vp-button vp-button-primary vp-header-cta" onClick={() => setScreen('login')}>Sign in <ArrowRight size={14}/></button>
        </div>}
        {(screen === 'login' || screen === 'register') && <button className="vp-auth-header-back" onClick={() => setScreen('home')}>← Back to storefront</button>}
      </div>
    </header>}
    {screen==='home' && renderHome()}
    {screen==='store' && renderStore()}
    {(screen==='login'||screen==='register') && renderAuth()}
    {screen==='workspace' && renderWorkspace()}
    {(screen === 'home' || screen === 'store') && <footer className={'vp-footer vp-footer-' + screen}><div className="vp-wrap vp-footer-inner"><Brand /><p>Hardware commerce and fulfilment · Pakistan edition prototype</p><span>Demo only · not a live service</span></div></footer>}

    {cartOpen && <div className="vp-overlay" onClick={() => setCartOpen(false)}><aside className="vp-drawer" onClick={(event) => event.stopPropagation()}>
      <div className="vp-drawer-head"><div><span className="vp-eyebrow">YOUR BASKET</span><h2>{checkoutDone?'Demo order created':'Cart summary'}</h2></div><button className="vp-icon-button" onClick={() => setCartOpen(false)} aria-label="Close cart"><X size={19}/></button></div>
      {checkoutDone ? <div className="vp-checkout-success"><span><Check size={26}/></span><h3>Order added to the demo.</h3><p>Your sample order was added to the workspace list. No payment was taken and no shipment was booked.</p><button className="vp-button vp-button-primary vp-button-wide" onClick={() => { setCartOpen(false); setCheckoutDone(false); setScreen('workspace'); setActiveTab('orders') }}>View demo orders</button></div> : <>
        <div className="vp-cart-lines">{cart.map((line)=><div className="vp-cart-line" key={line.product.id}><ProductPhoto product={line.product} className="vp-cart-image" alt="" /><div><strong>{line.product.name}</strong><small>{productPrice(line.product.pricePkr)}</small><div className="vp-stepper"><button onClick={() => changeQuantity(line.product.id,line.quantity-1)}>−</button><b>{line.quantity}</b><button onClick={() => changeQuantity(line.product.id,line.quantity+1)}>+</button></div></div><strong>{productPrice(line.product.pricePkr*line.quantity)}</strong></div>)}
          {cart.length===0&&<div className="vp-empty"><ShoppingBag size={26}/><strong>Your cart is empty</strong><p>Add something from the sample catalogue.</p><button className="vp-button vp-button-outline" onClick={() => { setCartOpen(false); openStore() }}>Browse products</button></div>}
        </div>
        {cart.length>0&&<form className="vp-checkout-form" onSubmit={handleCheckout}><div className="vp-cart-total"><span>Sample order total</span><strong>{productPrice(cartTotal)}</strong></div><p className="vp-inline-note">Displayed prices are illustrative and are not a quote.</p><label>Recipient name<input className="vp-input" value={checkoutName} onChange={(event)=>setCheckoutName(event.target.value)}/></label><label>Email<input className="vp-input" type="email" value={checkoutEmail} onChange={(event)=>setCheckoutEmail(event.target.value)}/></label><label>Delivery city<select className="vp-input" value={checkoutCity} onChange={(event)=>setCheckoutCity(event.target.value)}>{hubs.map((hub)=><option key={hub.code}>{hub.city}</option>)}</select></label><label>Payment method<select className="vp-input" value={checkoutPayment} onChange={(event)=>setCheckoutPayment(event.target.value as typeof checkoutPayment)}><option value="COD">Cash on delivery · simulated</option><option value="JAZZCASH">JazzCash · simulated</option><option value="EASYPAISA">Easypaisa · simulated</option><option value="RAAST">Raast · simulated</option><option value="CARD">Card · simulated</option></select></label>{formError&&<p className="vp-form-error">{formError}</p>}<button className="vp-button vp-button-primary vp-button-wide">Create demo order <ArrowRight size={15}/></button><p className="vp-tiny vp-muted">No provider is contacted. This only updates the browser session.</p></form>}
      </>}
    </aside></div>}

    {selectedProduct && <div className="vp-overlay" onClick={() => setSelectedProduct(null)}><section className="vp-product-modal" onClick={(event)=>event.stopPropagation()}><button className="vp-icon-button vp-modal-close" onClick={()=>setSelectedProduct(null)} aria-label="Close product"><X size={18}/></button><div className="vp-modal-image"><ProductPhoto product={selectedProduct} className="vp-modal-product-photo" /></div><div className="vp-modal-copy"><span className="vp-eyebrow">{titleCase(selectedProduct.category)} · {selectedProduct.sku}</span><h2>{selectedProduct.name}</h2><p>{selectedProduct.description}</p><div className="vp-modal-price">{productPrice(selectedProduct.pricePkr)} <small>sample PKR price</small></div><div className="vp-modal-details"><span>Brand<strong>{selectedProduct.brand}</strong></span><span>Sample stock<strong>{selectedProduct.stock} units</strong></span><span>Supplier<strong>{selectedProduct.supplier}</strong></span><span>Hub<strong>{selectedProduct.hub}</strong></span></div><button className="vp-button vp-button-primary vp-button-wide" onClick={()=>{addToCart(selectedProduct);setSelectedProduct(null)}}><Plus size={16}/> Add to cart</button><p className="vp-tiny vp-muted">Sample listing only. Not a verified offer or confirmed stock position.</p></div></section></div>}

    {notice&&<div className="vp-toast"><span><Check size={15}/></span>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss notice"><X size={15}/></button></div>}
    <div className="vp-prototype-ribbon"><Zap size={12}/> STATELESS PROTOTYPE · REFRESH TO RESET</div>
  </div>
}
