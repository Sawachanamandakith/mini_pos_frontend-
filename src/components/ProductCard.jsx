
import React, { useEffect, useState, useRef } from 'react'
import { getAllProducts, updateProductStatus, updateProductImage } from '../services/productService'
import { usdToFormattedLkr } from '../services/currency'
import { BASE } from '../services/api'
import AddProductModal from './AddProductModal'
import EditProductModal from './EditProductModal'

// Small image component that falls back to an icon when image fails to load
function ProductListImage({ src, alt, className }) {
  const [err, setErr] = useState(false)
  if (!src || err) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-2xl text-gray-400">📦</span>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className || 'w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-110'}
      onError={() => setErr(true)}
    />
  )
}

export default function Products() {
  const [products, setProducts] = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState('grid')
  const [isLoading, setIsLoading] = useState(true)
  const [showLowAlert, setShowLowAlert] = useState(true)
  const [activeTab, setActiveTab] = useState('active') // 'active' or 'inactive'

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = () => {
    setIsLoading(true)
    getAllProducts()
      .then(data => {
        console.log('Products loaded:', data) // Debug log
        setProducts(data)
        setIsLoading(false)
      })
      .catch(e => {
        console.error('Failed to load products', e)
        setIsLoading(false)
      })
  }

  const handleStatusUpdate = async (productId, currentStatus) => {
    try {
      // Convert string status to number for API
      // If current status is "True"/true (active), set to 0 (inactive)
      // If current status is "False"/false (inactive), set to 1 (active)
      const isActive = currentStatus === true || currentStatus === "True" || currentStatus === "true" || currentStatus === 1
      const newStatus = isActive ? 0 : 1
      
      console.log(`Updating product ${productId} from ${currentStatus} to ${newStatus}`) // Debug log
      
      await updateProductStatus(productId, newStatus)
      await loadProducts()
      return true
    } catch (err) {
      console.error('Failed to update product status', err)
      return false
    }
  }

  const getProductStatus = (product) => {
    // Handle various status formats
    const status = product.prd_IsActive || product.prdIsActive || product.PRDisActive || product.isActive
    
    // Convert to boolean for consistent comparison
    if (status === true || status === "True" || status === "true" || status === 1 || status === "1") {
      return true
    }
    return false
  }

  const filteredProducts = products.filter(p => {
    const matchesSearch = !query || 
      (p.prd_product_name || p.name || '').toLowerCase().includes(query.toLowerCase())
    
    // Filter by active/inactive tab
    const isActive = getProductStatus(p)
    const matchesTab = activeTab === 'active' ? isActive : !isActive
    
    return matchesSearch && matchesTab
  })

  const activeProducts = products.filter(p => getProductStatus(p) === true)
  const inactiveProducts = products.filter(p => getProductStatus(p) === false)
  
  const lowStockProducts = products.filter(p => {
    const s = Number(p.prd_stock_qty) || 0
    return s > 0 && s < 10 && getProductStatus(p) === true // Only show low stock for active products
  })
  const lowCount = lowStockProducts.length

  const ProductCard = ({ product, onClick }) => {
    const [imgError, setImgError] = useState(false)
    const [toggling, setToggling] = useState(false)
    const fileInputRef = useRef(null)
    const [uploading, setUploading] = useState(false)
    const id = product.prd_product_id || product.id
    const name = product.prd_product_name || product.name
    const barcode = product.prd_barcode
    const price = Number(product.prd_unit_price) || 0
    const stock = Number(product.prd_stock_qty) || 0
    const isActive = getProductStatus(product)
    const rawImg = product.IMAGEURL || product.imageUrl || product.image || ''
    let imageSrc = rawImg || ''
    if (rawImg && !rawImg.startsWith('http') && !rawImg.startsWith('data:') && !rawImg.startsWith('blob:')) {
      imageSrc = rawImg.startsWith('/') ? `${BASE}${rawImg}` : `${BASE}/${rawImg}`
    }

    return (
      <article 
        onClick={onClick}
        className="group bg-white rounded-xl border border-gray-200 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/50 transition-all duration-300 cursor-pointer overflow-hidden relative"
      >
        {/* Status Badge */}
        <div className="absolute top-3 left-3 z-20">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
            isActive 
              ? 'bg-green-100 text-green-700 border border-green-200' 
              : 'bg-gray-100 text-gray-600 border border-gray-200'
          }`}>
            {isActive ? '● Active' : '○ Inactive'}
          </span>
        </div>
        {/* top-right edit button removed; using inline pencil near bin instead */}

        {/* Image Container with Zoom Effect (click to change) */}
        <div
          onClick={(e) => { e.stopPropagation(); if (fileInputRef.current) fileInputRef.current.click(); }}
          className="relative h-48 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden cursor-pointer"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onClick={(e) => e.stopPropagation()}
            onChange={async (e) => {
              e.stopPropagation()
              const f = e.target.files && e.target.files[0]
              if (!f) return
              setUploading(true)
              try {
                await updateProductImage(id, f)
                await loadProducts()
              } catch (err) {
                console.error('Failed to upload image', err)
                alert('Failed to upload image')
              } finally {
                setUploading(false)
                e.target.value = ''
              }
            }}
          />

          {imageSrc && !imgError ? (
            <>
              <img
                src={imageSrc}
                alt={name}
                className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-1"
                onError={() => setImgError(true)}
              />

              <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300" />

              {/* Quick view indicator */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white text-xs text-center py-1">Click to change image</p>
              </div>
            </>
          ) : (
            <div className="fallback-icon w-full h-full flex items-center justify-center">
              <span className="text-4xl text-gray-400">📦</span>
            </div>
          )}

          {uploading && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <svg className="animate-spin h-8 w-8 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8z" />
              </svg>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="mb-3">
            <h3 className="font-semibold text-gray-800 text-lg mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
              {name}
            </h3>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <span className="bg-gray-100 px-2 py-0.5 rounded-full">#{barcode?.slice(-6)}</span>
            </div>
          </div>

            <div className="flex items-center justify-between">
            <div>
              <div className="text-xl font-bold text-gray-800">
                {usdToFormattedLkr(price)}
              </div>
              <div className="flex items-center gap-1 mt-1">
                <div className={`w-2 h-2 rounded-full ${stock > 0 ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                <span className="text-xs text-gray-600">
                  {stock > 0 ? `${stock} in stock` : 'Out of stock'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={(e) => { e.stopPropagation(); setEditProduct(product); setShowEdit(true); }}
                className="p-2 rounded-md bg-white shadow-sm hover:bg-gray-50 flex items-center justify-center"
                title="Edit product"
              >
                <img src="/pencil.png" alt="Edit" className="h-4 w-4" />
              </button>

              <button
                onClick={async (e) => {
                  e.stopPropagation()
                  if (toggling) return
                  setToggling(true)
                  await handleStatusUpdate(id, isActive)
                  setToggling(false)
                }}
                className={`p-2 rounded-md flex items-center justify-center transition-colors ${
                  isActive ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
                }`}
                title={isActive ? 'Mark inactive' : 'Mark active'}
              >
                {toggling ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8z" />
                  </svg>
                ) : (
                  isActive ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  const ProductListItem = ({ product, onClick }) => {
    const [toggling, setToggling] = useState(false)
    const id = product.prd_product_id || product.id
    const name = product.prd_product_name || product.name
    const barcode = product.prd_barcode
    const price = Number(product.prd_unit_price) || 0
    const stock = Number(product.prd_stock_qty) || 0
    const isActive = getProductStatus(product)
    const rawImg2 = product.IMAGEURL || product.imageUrl || product.image || ''
    let imageSrc2 = rawImg2 || ''
    if (rawImg2 && !rawImg2.startsWith('http') && !rawImg2.startsWith('data:') && !rawImg2.startsWith('blob:')) {
      imageSrc2 = rawImg2.startsWith('/') ? `${BASE}${rawImg2}` : `${BASE}/${rawImg2}`
    }

    return (
      <div 
        onClick={onClick}
        className="group bg-white rounded-xl border border-gray-200 hover:border-blue-200 hover:shadow-md transition-all duration-300 cursor-pointer p-4 flex items-center gap-4"
      >
        <div className="w-16 h-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg overflow-hidden flex-shrink-0">
          {imageSrc2 ? (
            <ProductListImage src={imageSrc2} alt={name} />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-2xl text-gray-400">📦</span>
            </div>
          )}
        </div>

        <div className="flex-1 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
              {name}
            </h3>
            <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
              <span>Barcode: {barcode}</span>
              <span>•</span>
              <span>Stock: {stock}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xl font-bold text-gray-800">{usdToFormattedLkr(price)}</div>
            <span className={`px-3 py-1 text-xs font-medium rounded-full ${
              isActive 
                ? 'bg-green-100 text-green-700 border border-green-200' 
                : 'bg-gray-100 text-gray-600 border border-gray-200'
            }`}>
              {isActive ? 'Active' : 'Inactive'}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); setEditProduct(product); setShowEdit(true); }}
              className="p-2 rounded-md bg-white shadow-sm hover:bg-gray-50 flex items-center justify-center"
              title="Edit product"
            >
              <img src="/pencil.png" alt="Edit" className="h-4 w-4" />
            </button>

            <button
              onClick={async (e) => {
                e.stopPropagation()
                if (toggling) return
                setToggling(true)
                await handleStatusUpdate(id, isActive)
                setToggling(false)
              }}
              className={`p-2 rounded-md flex items-center justify-center transition-colors ${
                isActive ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
              }`}
              title={isActive ? 'Mark inactive' : 'Mark active'}
            >
              {toggling ? (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8z" />
                </svg>
              ) : (
                isActive ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )
              )}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Products</h1>
            <p className="text-gray-600 mt-1">Manage your product inventory</p>
          </div>
          
          <button
            onClick={() => setShowAdd(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl font-medium hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 flex items-center gap-2"
          >
            <span>+</span>
            Add Product
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl text-blue-600">📦</span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Items</p>
              <p className="text-2xl font-bold text-gray-800">{
                products.reduce((s, p) => s + (Number(p.prd_stock_qty) || 0), 0)
              }</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl text-green-600">✓</span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Products</p>
              <p className="text-2xl font-bold text-gray-800">{activeProducts.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl text-gray-600">○</span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Inactive Products</p>
              <p className="text-2xl font-bold text-gray-800">{inactiveProducts.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <span className="text-xl font-bold text-purple-600">Rs</span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-800">{
                usdToFormattedLkr(products.reduce((s, p) => s + ((Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0)), 0))
              }</p>
            </div>
          </div>
        </div>

        {/* Low stock alert - only for active products */}
        {lowCount > 0 && showLowAlert && activeTab === 'active' && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-700 font-bold">⚠️</div>
              <div>
                <p className="font-medium text-red-800">Low stock alert — {lowCount} product{lowCount>1?'s':''} below 10 units</p>
                <p className="text-sm text-red-700 mt-1">
                  {lowStockProducts.slice(0,5).map(p => `${p.prd_product_name} (${p.prd_stock_qty})`).join(', ')}{lowStockProducts.length > 5 ? ', ...' : ''}
                </p>
              </div>
            </div>
            <button onClick={() => setShowLowAlert(false)} className="text-sm text-red-700 hover:underline">Dismiss</button>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('active')}
              className={`pb-4 px-1 relative font-medium text-sm transition-colors ${
                activeTab === 'active'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Active Products
              {activeProducts.length > 0 && (
                <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                  activeTab === 'active' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  {activeProducts.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('inactive')}
              className={`pb-4 px-1 relative font-medium text-sm transition-colors ${
                activeTab === 'inactive'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Inactive Products
              {inactiveProducts.length > 0 && (
                <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                  activeTab === 'inactive' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  {inactiveProducts.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${activeTab} products by name...`}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
            
            {query && (
              <button
                onClick={() => setQuery('')}
                className="px-4 py-3 text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors flex items-center gap-2"
              >
                <span>✕</span>
                Clear
              </button>
            )}

            {/* View Toggle */}
            <div className="flex items-center gap-2 border-l border-gray-200 pl-4">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                }`}
                title="Grid view"
              >
                <span className="text-xl">⊞</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                }`}
                title="List view"
              >
                <span className="text-xl">☰</span>
              </button>
            </div>
          </div>
        </div>

        {/* Products Grid/List */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <span className="text-6xl text-gray-400 mb-4 block">📦</span>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No {activeTab} products found
            </h3>
            <p className="text-gray-600 mb-6">
              {query ? 'Try adjusting your search' : `No ${activeTab} products available`}
            </p>
            {activeTab === 'inactive' && activeProducts.length > 0 && (
              <button
                onClick={() => setActiveTab('active')}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                View active products →
              </button>
            )}
            {activeTab === 'active' && (
              <button
                onClick={() => setShowAdd(true)}
                className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                <span>+</span>
                Add your first product
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.prd_product_id || product.id}
                product={product}
                onClick={() => {
                  setEditProduct(product)
                  setShowEdit(true)
                }}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map(product => (
              <ProductListItem
                key={product.prd_product_id || product.id}
                product={product}
                onClick={() => {
                  setEditProduct(product)
                  setShowEdit(true)
                }}
              />
            ))}
          </div>
        )}

        {/* Quick Actions Bar */}
        {filteredProducts.length > 0 && (
          <div className="mt-6 flex justify-between items-center text-sm text-gray-500">
            <span>Showing {filteredProducts.length} {activeTab} products</span>
            <div className="flex gap-4">
              {activeTab === 'inactive' && inactiveProducts.length > 0 && (
                <button
                  onClick={async () => {
                    if (window.confirm('Activate all inactive products?')) {
                      // You can implement bulk activation here
                    }
                  }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Activate all
                </button>
              )}
            </div>
          </div>
        )}

        {/* Modals */}
        <AddProductModal 
          open={showAdd} 
          onClose={() => setShowAdd(false)} 
          onAdded={loadProducts}
        />
        
        <EditProductModal 
          open={showEdit} 
          product={editProduct} 
          onClose={() => setShowEdit(false)} 
          onUpdated={loadProducts}
        />
      </div>
    </div>
  )
}