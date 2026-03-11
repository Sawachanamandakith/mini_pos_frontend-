// import React from 'react'
// import { Link, useNavigate } from 'react-router-dom'

// export default function Header(){
//   const nav = useNavigate()
//   const logged = localStorage.getItem('pos_user') === 'admin'
//   function logout(){
//     localStorage.removeItem('pos_user')
//     nav('/login')
//   }
//   return (
//     <header className="bg-white shadow">
//       <div className="container mx-auto px-4 py-3 flex justify-between items-center">
//         <div className="flex items-center gap-4">
//           <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">POS</div>
//           <div>
//             <div className="font-bold">POS System</div>
//             <div className="text-xs text-slate-500">Quick sales & reports</div>
//           </div>
//         </div>
//         <nav className="flex items-center gap-3">
//           {logged && <>
//             <Link to="/" className="text-sm text-slate-700">Dashboard</Link>
//             <Link to="/products" className="text-sm text-slate-700">Products</Link>
//             <Link to="/reports" className="text-sm text-slate-700">Reports</Link>
//             <button onClick={logout} className="ml-3 bg-red-500 text-white px-3 py-1 rounded text-sm">Logout</button>
//           </>}
//         </nav>
//       </div>
//     </header>
//   )
// }
import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Package, 
  BarChart3, 
  LogOut, 
  Menu, 
  X,
  User,
  ChevronDown,
  ShoppingBag,
  Bell
  ,AlertTriangle, Image
} from 'lucide-react'

export default function Header() {
  const nav = useNavigate()
  const location = useLocation()
  const logged = localStorage.getItem('pos_user') === 'admin'
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [lowStockProducts, setLowStockProducts] = useState([])
  const [loadingLow, setLoadingLow] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const notifRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
    setShowProfileMenu(false)
  }, [location])

  function logout() {
    localStorage.removeItem('pos_user')
    nav('/login')
  }

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/products', label: 'Products', icon: Package },
    { path: '/reports', label: 'Reports', icon: BarChart3 },
  ]

  async function loadLowStock() {
    try {
      setLoadingLow(true)
      const { getAllProducts } = await import('../services/productService')
      const prods = await getAllProducts()
      const low = (prods || []).filter(p => {
        const qty = Number(p.prd_stock_qty ?? p.prdStockQty ?? 0)
        return qty > 0 && qty < 10
      })
      setLowStockProducts(low)
    } catch (e) {
      console.error('Failed to load low stock products', e)
    } finally {
      setLoadingLow(false)
    }
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false)
      }
    }
    if (showNotifications) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showNotifications])

  const isActive = (path) => location.pathname === path

  if (!logged) return null

  return (
    <>
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-white/95 backdrop-blur-md shadow-lg py-2' 
            : 'bg-white shadow-md py-3'
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo Section */}
            <Link 
              to="/" 
              className="flex items-center gap-3 group"
            >
              <div className="relative">
                <img src="/logo.jpg" alt="POS logo" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='/Store.jpg'}} className="w-10 h-10 rounded-xl object-contain bg-white shadow-lg transition-all duration-300 group-hover:scale-105" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full animate-pulse"></div>
              </div>
              <div className="hidden sm:block">
                <div className="font-bold text-gray-800 leading-tight group-hover:text-blue-600 transition-colors">
                  POS System
                </div>
                <div className="text-xs text-gray-500 flex items-center gap-1">
                  <span className="w-1 h-1 bg-green-500 rounded-full"></span>
                  Quick sales & reports
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 group ${
                      isActive(item.path)
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50/50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive(item.path) ? 'text-blue-600' : 'text-gray-400'
                    }`} />
                    {item.label}
                    {isActive(item.path) && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-600 rounded-full"></span>
                    )}
                  </Link>
                )
              })}
            </nav>

            {/* Right Section */}
            <div className="flex items-center gap-2 relative" ref={notifRef}>
              {/* Notification Bell */}
              <button
                onClick={async () => {
                  const willOpen = !showNotifications
                  setShowNotifications(willOpen)
                  if (willOpen && lowStockProducts.length === 0) await loadLowStock()
                }}
                className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200 group"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5 transition-transform group-hover:scale-110" />
                {lowStockProducts.length > 0 && (
                  <span className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-3 h-3 bg-red-500 rounded-full ring-2 ring-white text-[10px] flex items-center justify-center text-white">
                    {lowStockProducts.length}
                  </span>
                )}
              </button>

              {/* Notifications Popup */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                  <div className="flex items-start gap-3 px-4 py-4 bg-gradient-to-r from-yellow-50 to-white">
                    <div className="p-2 bg-yellow-100 rounded-lg text-yellow-600">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-gray-800">Low stock alert</div>
                      <div className="text-xs text-gray-500 mt-1">{loadingLow ? 'Checking stock…' : `${lowStockProducts.length} product${lowStockProducts.length !== 1 ? 's' : ''} below 10 units`}</div>
                    </div>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-sm text-gray-400 hover:text-gray-700"
                      aria-label="Close notifications"
                    >
                      Close
                    </button>
                  </div>

                  <div className="max-h-64 overflow-y-auto divide-y">
                    {loadingLow && (
                      <div className="p-4 text-sm text-gray-500">Loading…</div>
                    )}

                    {!loadingLow && lowStockProducts.length === 0 && (
                      <div className="p-5 text-sm text-gray-500">You're all stocked up — no low stock items.</div>
                    )}

                    {!loadingLow && lowStockProducts.map((p) => (
                      <div key={p.prd_id ?? p.id ?? p.prd_barcode} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
                        <div className="w-10 h-10 bg-gray-100 rounded-md flex items-center justify-center text-gray-400">
                          <Image className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-800 truncate">{p.prd_product_name || p.productName || p.name}</div>
                          <div className="text-xs text-gray-400 truncate">{p.prd_barcode || ''}</div>
                        </div>
                        <div className="ml-2">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-red-50 text-red-700 border border-red-100">{p.prd_stock_qty ?? p.prdStockQty}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
                    <button
                      onClick={() => {
                        setShowNotifications(false)
                        nav('/products')
                      }}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      View all products
                    </button>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          setLowStockProducts([])
                          setShowNotifications(false)
                        }}
                        className="text-sm text-gray-600 hover:text-gray-800"
                      >
                        Dismiss
                      </button>
                      <button
                        onClick={() => loadLowStock()}
                        className="text-sm bg-white border border-gray-200 px-3 py-1 rounded text-gray-700 hover:bg-gray-50"
                      >
                        Refresh
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Profile Menu */}
              <div className="relative hidden sm:block">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-all duration-200 group"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold text-sm shadow-md">
                      A
                    </div>
                    <div className="hidden lg:block text-left">
                      <div className="text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors">
                        Admin User
                      </div>
                      <div className="text-xs text-gray-500">Administrator</div>
                    </div>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-all duration-200 ${
                    showProfileMenu ? 'rotate-180' : ''
                  }`} />
                </button>

                {/* Profile Dropdown */}
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-slideDown">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-800">Signed in as</p>
                      <p className="text-sm text-gray-600 mt-1">admin@pos.com</p>
                    </div>
                    
                    <div className="py-2">
                      <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 group">
                        <User className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                        <span className="group-hover:text-blue-600">Profile Settings</span>
                      </button>
                      
                      <button
                        onClick={logout}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 group"
                      >
                        <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              {/* Desktop Logout Button (shown on small screens) */}
              <button
                onClick={logout}
                className="hidden sm:block md:hidden p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all duration-200"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mobile Navigation Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden mt-4 pb-3 animate-slideDown">
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-3 ${
                        isActive(item.path)
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50/50'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${
                        isActive(item.path) ? 'text-blue-600' : 'text-gray-400'
                      }`} />
                      {item.label}
                    </Link>
                  )
                })}
                
                {/* Mobile Profile Section */}
                <div className="border-t border-gray-100 mt-2 pt-2">
                  <div className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-semibold">
                        A
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-800">Admin User</div>
                        <div className="text-xs text-gray-500">admin@pos.com</div>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={logout}
                    className="w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-3"
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </button>
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Spacer to prevent content from hiding under fixed header */}
      <div className="h-16"></div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slideDown {
          animation: slideDown 0.2s ease-out;
        }
      `}</style>
    </>
  )
}