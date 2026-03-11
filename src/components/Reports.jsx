
// import React, { useEffect, useState } from 'react'
// import { getAllProducts } from '../services/productService'
// import { usdToFormattedLkr, usdToLkr } from '../services/currency'
// import { 
//   BarChart3, 
//   Package, 
//   DollarSign, 
//   TrendingUp, 
//   Download,
//   Search,
//   X,
//   AlertTriangle,
//   CheckCircle,
//   Archive,
//   Grid,
//   List,
//   Printer
// } from 'lucide-react'

// export default function Reports() {
//   const [products, setProducts] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [searchTerm, setSearchTerm] = useState('')
//   const [sortConfig, setSortConfig] = useState({ key: 'prd_product_name', direction: 'asc' })
//   const [viewMode, setViewMode] = useState('table') // 'table' or 'grid'
//   const [selectedCategory, setSelectedCategory] = useState('all')
//   const [dateRange, setDateRange] = useState('all')

//   useEffect(() => {
//     loadProducts()
//   }, [])

//   const loadProducts = async () => {
//     setLoading(true)
//     try {
//       const data = await getAllProducts()
//       setProducts(data)
//     } catch (e) {
//       alert('Failed to load products: ' + e.message)
//     } finally {
//       setLoading(false)
//     }
//   }

//   // Calculate statistics
//   const totalProducts = products.length
//   const totalStock = products.reduce((sum, p) => sum + (Number(p.prd_stock_qty) || 0), 0)
//   const totalValue = products.reduce((sum, p) => sum + (Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0), 0)
//   const averagePrice = totalProducts > 0 ? totalValue / totalStock : 0
//   const activeProducts = products.filter(p => 
//     String(p.prd_IsActive || p.prdIsActive || p.PRDisActive || '').toLowerCase() === 'true'
//   ).length
//   const lowStockProducts = products.filter(p => (Number(p.prd_stock_qty) || 0) < 10).length
//   const outOfStock = products.filter(p => (Number(p.prd_stock_qty) || 0) === 0).length

//   // Filter and search
//   const filteredProducts = products
//     .filter(p => {
//       // Search filter
//       const matchesSearch = !searchTerm || 
//         (p.prd_product_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
//         (p.prd_barcode || '').toLowerCase().includes(searchTerm.toLowerCase())
      
//       // Category filter (you can expand this based on your product categories)
//       const matchesCategory = selectedCategory === 'all' || 
//         (selectedCategory === 'active' && String(p.prd_IsActive || '').toLowerCase() === 'true') ||
//         (selectedCategory === 'inactive' && String(p.prd_IsActive || '').toLowerCase() !== 'true') ||
//         (selectedCategory === 'lowstock' && (Number(p.prd_stock_qty) || 0) < 10) ||
//         (selectedCategory === 'outofstock' && (Number(p.prd_stock_qty) || 0) === 0)
      
//       return matchesSearch && matchesCategory
//     })
//     .sort((a, b) => {
//       const aVal = a[sortConfig.key] || ''
//       const bVal = b[sortConfig.key] || ''
//       if (sortConfig.direction === 'asc') {
//         return aVal > bVal ? 1 : -1
//       }
//       return aVal < bVal ? 1 : -1
//     })

//   const handleSort = (key) => {
//     setSortConfig(prev => ({
//       key,
//       direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
//     }))
//   }

//   const exportToCSV = () => {
//     const headers = ['Product Name', 'Barcode', 'Price', 'Stock', 'Status', 'Total Value']
//     const csvData = products.map(p => {
//       const unitInr = usdToLkr(Number(p.prd_unit_price) || 0).toFixed(2)
//       const totalInr = usdToLkr((Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0)).toFixed(2)
//       return [
//         p.prd_product_name,
//         p.prd_barcode,
//         unitInr,
//         p.prd_stock_qty,
//         String(p.prd_IsActive || '').toLowerCase() === 'true' ? 'Active' : 'Inactive',
//         totalInr
//       ]
//     })
    
//     const csvContent = [headers, ...csvData]
//       .map(row => row.join(','))
//       .join('\n')
    
//     const blob = new Blob([csvContent], { type: 'text/csv' })
//     const url = window.URL.createObjectURL(blob)
//     const a = document.createElement('a')
//     a.href = url
//     a.download = `products-report-${new Date().toISOString().split('T')[0]}.csv`
//     a.click()
//   }

//   const printReport = () => {
//     const printWindow = window.open('', '_blank')
//     printWindow.document.write(`
//       <html>
//         <head>
//           <title>Products Report</title>
//           <style>
//             body { font-family: Arial, sans-serif; padding: 20px; }
//             h1 { color: #333; }
//             .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 20px 0; }
//             .stat-card { background: #f5f5f5; padding: 10px; border-radius: 5px; }
//             table { width: 100%; border-collapse: collapse; margin-top: 20px; }
//             th { background: #4F46E5; color: white; padding: 10px; text-align: left; }
//             td { padding: 8px; border-bottom: 1px solid #ddd; }
//             .active { color: green; }
//             .inactive { color: red; }
//             .footer { margin-top: 20px; text-align: center; color: #666; }
//           </style>
//         </head>
//         <body>
//           <h1>Products Report</h1>
//           <p>Generated on: ${new Date().toLocaleString()}</p>
          
//           <div class="stats">
//             <div class="stat-card">
//               <h3>Total Products</h3>
//               <p style="font-size: 24px; font-weight: bold;">${totalProducts}</p>
//             </div>
//             <div class="stat-card">
//               <h3>Total Stock</h3>
//               <p style="font-size: 24px; font-weight: bold;">${totalStock}</p>
//             </div>
//             <div class="stat-card">
//               <h3>Total Value</h3>
//               <p style="font-size: 24px; font-weight: bold;">${usdToFormattedLkr(totalValue)}</p>
//             </div>
//             <div class="stat-card">
//               <h3>Low Stock Items</h3>
//               <p style="font-size: 24px; font-weight: bold; color: ${lowStockProducts > 0 ? '#f59e0b' : '#10b981'}">${lowStockProducts}</p>
//             </div>
//           </div>

//           <table>
//             <thead>
//               <tr>
//                 <th>Product Name</th>
//                 <th>Barcode</th>
//                 <th>Price</th>
//                 <th>Stock</th>
//                 <th>Status</th>
//                 <th>Total Value</th>
//               </tr>
//             </thead>
//             <tbody>
//               ${products.map(p => `
//                 <tr>
//                   <td>${p.prd_product_name}</td>
//                   <td>${p.prd_barcode}</td>
//                   <td>${usdToFormattedLkr(Number(p.prd_unit_price))}</td>
//                   <td>${p.prd_stock_qty}</td>
//                   <td class="${String(p.prd_IsActive || '').toLowerCase() === 'true' ? 'active' : 'inactive'}">
//                     ${String(p.prd_IsActive || '').toLowerCase() === 'true' ? 'Active' : 'Inactive'}
//                   </td>
//                   <td>${usdToFormattedLkr(((Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0)))}</td>
//                 </tr>
//               `).join('')}
//             </tbody>
//           </table>
          
//           <div class="footer">
//             <p>Report generated by POS System</p>
//           </div>
//         </body>
//       </html>
//     `)
//     printWindow.document.close()
//     printWindow.print()
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4"></div>
//           <p className="text-gray-600">Loading reports...</p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Header */}
//         <div className="flex items-center justify-between mb-8">
//           <div>
//             <h1 className="text-3xl font-bold text-gray-900">Products Report</h1>
//             <p className="text-gray-600 mt-1">Comprehensive overview of your inventory</p>
//           </div>
          
//           <div className="flex items-center gap-3">
//             <button
//               onClick={printReport}
//               className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
//             >
//               <Printer className="w-4 h-4" />
//               Print
//             </button>
//             <button
//               onClick={exportToCSV}
//               className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg shadow-indigo-500/30 flex items-center gap-2"
//             >
//               <Download className="w-4 h-4" />
//               Export CSV
//             </button>
//           </div>
//         </div>

        
//         {/* Top summary cards removed per request */}

//         {/* Status Cards */}
//         {/* Top summary cards removed per request */}
//         {/* Filters and Search */}
//         <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
//           <div className="flex flex-col lg:flex-row gap-4">
//             <div className="flex-1 relative">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//               <input
//                 type="text"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 placeholder="Search products by name or barcode..."
//                 className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
//               />
//             </div>

//             <div className="flex gap-2">
//               <select
//                 value={selectedCategory}
//                 onChange={(e) => setSelectedCategory(e.target.value)}
//                 className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
//               >
//                 <option value="all">All Products</option>
//                 <option value="active">Active Only</option>
//                 <option value="inactive">Inactive Only</option>
//                 <option value="lowstock">Low Stock (&lt;10)</option>
//                 <option value="outofstock">Out of Stock</option>
//               </select>

//               <select
//                 value={dateRange}
//                 onChange={(e) => setDateRange(e.target.value)}
//                 className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
//               >
//                 <option value="all">All Time</option>
//                 <option value="today">Today</option>
//                 <option value="week">This Week</option>
//                 <option value="month">This Month</option>
//                 <option value="year">This Year</option>
//               </select>

//               <div className="flex items-center gap-1 border-l border-gray-200 pl-2">
//                 <button
//                   onClick={() => setViewMode('table')}
//                   className={`p-2 rounded-lg transition-colors ${
//                     viewMode === 'table' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400 hover:text-gray-600'
//                   }`}
//                 >
//                   <List className="w-5 h-5" />
//                 </button>
//                 <button
//                   onClick={() => setViewMode('grid')}
//                   className={`p-2 rounded-lg transition-colors ${
//                     viewMode === 'grid' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400 hover:text-gray-600'
//                   }`}
//                 >
//                   <Grid className="w-5 h-5" />
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Results Summary */}
//         <div className="flex items-center justify-between mb-4">
//           <p className="text-sm text-gray-600">
//             Showing <span className="font-semibold">{filteredProducts.length}</span> of{' '}
//             <span className="font-semibold">{products.length}</span> products
//           </p>
//           {searchTerm && (
//             <button
//               onClick={() => setSearchTerm('')}
//               className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
//             >
//               <X className="w-3 h-3" />
//               Clear search
//             </button>
//           )}
//         </div>

//         {/* Table View */}
//         {viewMode === 'table' ? (
//           <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="w-full">
//                 <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
//                   <tr>
//                     {['Product', 'Barcode', 'Price', 'Stock', 'Status', 'Total Value'].map((header, index) => (
//                       <th
//                         key={header}
//                         onClick={() => handleSort(
//                           index === 0 ? 'prd_product_name' :
//                           index === 1 ? 'prd_barcode' :
//                           index === 2 ? 'prd_unit_price' :
//                           index === 3 ? 'prd_stock_qty' :
//                           index === 4 ? 'prd_IsActive' : 'total_value'
//                         )}
//                         className="px-6 py-4 text-left text-sm font-semibold text-gray-700 cursor-pointer hover:bg-gray-200/50 transition-colors"
//                       >
//                         <div className="flex items-center gap-2">
//                           {header}
//                           {sortConfig.key === (
//                             index === 0 ? 'prd_product_name' :
//                             index === 1 ? 'prd_barcode' :
//                             index === 2 ? 'prd_unit_price' :
//                             index === 3 ? 'prd_stock_qty' :
//                             index === 4 ? 'prd_IsActive' : 'total_value'
//                           ) && (
//                             <span className="text-xs">
//                               {sortConfig.direction === 'asc' ? '↑' : '↓'}
//                             </span>
//                           )}
//                         </div>
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-100">
//                   {filteredProducts.map((p) => {
//                     const totalValue = (Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0)
//                     const isActive = String(p.prd_IsActive || p.prdIsActive || p.PRDisActive || '').toLowerCase() === 'true'
                    
//                     return (
//                       <tr key={p.prd_product_id || p.id} className="hover:bg-gray-50 transition-colors">
//                         <td className="px-6 py-4">
//                           <div className="font-medium text-gray-800">{p.prd_product_name}</div>
//                         </td>
//                         <td className="px-6 py-4">
//                           <code className="text-sm bg-gray-100 px-2 py-1 rounded text-gray-600">
//                             {p.prd_barcode}
//                           </code>
//                         </td>
//                         <td className="px-6 py-4 font-medium text-gray-800">
//                           {usdToFormattedLkr(Number(p.prd_unit_price))}
//                         </td>
//                         <td className="px-6 py-4">
//                           <div className="flex items-center gap-2">
//                             <span className={`font-medium ${
//                               p.prd_stock_qty === 0 ? 'text-red-600' :
//                               p.prd_stock_qty < 10 ? 'text-orange-600' :
//                               'text-green-600'
//                             }`}>
//                               {p.prd_stock_qty}
//                             </span>
//                             {p.prd_stock_qty < 10 && (
//                               <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
//                                 Low
//                               </span>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-6 py-4">
//                           <span className={`px-3 py-1 text-xs font-medium rounded-full ${
//                             isActive 
//                               ? 'bg-green-100 text-green-700 border border-green-200' 
//                               : 'bg-red-100 text-red-700 border border-red-200'
//                           }`}>
//                             {isActive ? 'Active' : 'Inactive'}
//                           </span>
//                         </td>
//                         <td className="px-6 py-4 font-semibold text-indigo-600">
//                           {usdToFormattedLkr(totalValue)}
//                         </td>
//                       </tr>
//                     )
//                   })}
//                 </tbody>
//               </table>
//             </div>

//             {filteredProducts.length === 0 && (
//               <div className="text-center py-12">
//                 <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
//                 <h3 className="text-gray-800 font-medium mb-2">No products found</h3>
//                 <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
//               </div>
//             )}
//           </div>
//         ) : (
//           /* Grid View */
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
//             {filteredProducts.map((p) => {
//               const totalValue = (Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0)
//               const isActive = String(p.prd_IsActive || p.prdIsActive || p.PRDisActive || '').toLowerCase() === 'true'
              
//               return (
//                 <div key={p.prd_product_id || p.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all hover:border-indigo-200">
//                   <div className="flex items-start justify-between mb-4">
//                     <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-xl flex items-center justify-center">
//                       <Package className="w-6 h-6 text-indigo-600" />
//                     </div>
//                     <span className={`px-3 py-1 text-xs font-medium rounded-full ${
//                       isActive 
//                         ? 'bg-green-100 text-green-700 border border-green-200' 
//                         : 'bg-red-100 text-red-700 border border-red-200'
//                     }`}>
//                       {isActive ? 'Active' : 'Inactive'}
//                     </span>
//                   </div>

//                   <h3 className="font-semibold text-gray-800 text-lg mb-2">{p.prd_product_name}</h3>
                  
//                   <div className="space-y-2 mb-4">
//                     <div className="flex items-center justify-between text-sm">
//                       <span className="text-gray-500">Barcode:</span>
//                       <code className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">{p.prd_barcode}</code>
//                     </div>
//                     <div className="flex items-center justify-between text-sm">
//                       <span className="text-gray-500">Price:</span>
//                       <span className="font-medium text-gray-800">{usdToFormattedLkr(Number(p.prd_unit_price))}</span>
//                     </div>
//                     <div className="flex items-center justify-between text-sm">
//                       <span className="text-gray-500">Stock:</span>
//                       <span className={`font-medium ${
//                         p.prd_stock_qty === 0 ? 'text-red-600' :
//                         p.prd_stock_qty < 10 ? 'text-orange-600' :
//                         'text-green-600'
//                       }`}>{p.prd_stock_qty}</span>
//                     </div>
//                   </div>

//                   <div className="pt-4 border-t border-gray-100">
//                   <div className="flex items-center justify-between">
//                       <span className="text-sm text-gray-500">Total Value</span>
//                       <span className="text-lg font-bold text-indigo-600">{usdToFormattedLkr(totalValue)}</span>
//                     </div>
//                   </div>
//                 </div>
//               )
//             })}
//           </div>
//         )}

//         {/* Footer Summary */}
//         {filteredProducts.length > 0 && (
//           <div className="mt-6 bg-white rounded-xl border border-gray-200 p-4">
//             <div className="flex items-center justify-between text-sm">
//               <div className="flex items-center gap-6">
//                 <div>
//                   <span className="text-gray-500">Total Products:</span>
//                   <span className="ml-2 font-semibold text-gray-800">{filteredProducts.length}</span>
//                 </div>
//                 <div>
//                   <span className="text-gray-500">Total Stock:</span>
//                   <span className="ml-2 font-semibold text-gray-800">
//                     {filteredProducts.reduce((sum, p) => sum + (Number(p.prd_stock_qty) || 0), 0)}
//                   </span>
//                 </div>
//                 <div>
//                   <span className="text-gray-500">Total Value:</span>
//                   <span className="ml-2 font-semibold text-indigo-600">
//                     {usdToFormattedLkr(filteredProducts.reduce((sum, p) => 
//                       sum + (Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0), 0
//                     ))}
//                   </span>
//                 </div>
//               </div>
//               <button
//                 onClick={loadProducts}
//                 className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
//               >
//                 Refresh Data
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }
import React, { useEffect, useState, useMemo } from 'react'
import { getAllProducts } from '../services/productService'
import { usdToFormattedLkr, usdToLkr } from '../services/currency'
import { 
  BarChart3, 
  Package, 
  DollarSign, 
  TrendingUp, 
  Download,
  Search,
  X,
  AlertTriangle,
  CheckCircle,
  Archive,
  Grid,
  List,
  Printer,
  Filter,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  RefreshCw,
  PieChart,
  TrendingDown,
  TrendingUp as TrendingUpIcon,
  Clock,
  Calendar,
  Sparkles
} from 'lucide-react'

export default function Reports() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortConfig, setSortConfig] = useState({ key: 'prd_product_name', direction: 'asc' })
  const [viewMode, setViewMode] = useState('table')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [dateRange, setDateRange] = useState('all')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedProducts, setSelectedProducts] = useState([])
  const [showStats, setShowStats] = useState(true)
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [stockRange, setStockRange] = useState({ min: '', max: '' })

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const data = await getAllProducts()
      setProducts(data)
    } catch (e) {
      alert('Failed to load products: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  // Advanced statistics
  const statistics = useMemo(() => {
    const total = products.length
    const totalStock = products.reduce((sum, p) => sum + (Number(p.prd_stock_qty) || 0), 0)
    const totalValue = products.reduce((sum, p) => sum + (Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0), 0)
    
    const active = products.filter(p => 
      String(p.prd_IsActive || p.prdIsActive || p.PRDisActive || '').toLowerCase() === 'true'
    ).length
    
    const lowStock = products.filter(p => {
      const stock = Number(p.prd_stock_qty) || 0
      return stock > 0 && stock < 10
    }).length
    
    const outOfStock = products.filter(p => (Number(p.prd_stock_qty) || 0) === 0).length
    
    const categoryDistribution = products.reduce((acc, p) => {
      const category = p.prd_category || 'Uncategorized'
      acc[category] = (acc[category] || 0) + 1
      return acc
    }, {})

    const priceRanges = {
      low: products.filter(p => (Number(p.prd_unit_price) || 0) < 100).length,
      medium: products.filter(p => {
        const price = Number(p.prd_unit_price) || 0
        return price >= 100 && price < 500
      }).length,
      high: products.filter(p => (Number(p.prd_unit_price) || 0) >= 500).length
    }

    const averagePrice = total > 0 ? totalValue / totalStock : 0
    const mostExpensive = Math.max(...products.map(p => Number(p.prd_unit_price) || 0))
    const cheapest = Math.min(...products.map(p => Number(p.prd_unit_price) || Infinity))

    return {
      total,
      totalStock,
      totalValue,
      active,
      inactive: total - active,
      lowStock,
      outOfStock,
      healthyStock: total - (lowStock + outOfStock),
      categoryDistribution,
      priceRanges,
      averagePrice,
      mostExpensive: mostExpensive === -Infinity ? 0 : mostExpensive,
      cheapest: cheapest === Infinity ? 0 : cheapest
    }
  }, [products])

  // Filter and search
  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        // Search filter
        const matchesSearch = !searchTerm || 
          (p.prd_product_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (p.prd_barcode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (p.prd_category || '').toLowerCase().includes(searchTerm.toLowerCase())
        
        // Category filter
        const matchesCategory = selectedCategory === 'all' || 
          (selectedCategory === 'active' && String(p.prd_IsActive || '').toLowerCase() === 'true') ||
          (selectedCategory === 'inactive' && String(p.prd_IsActive || '').toLowerCase() !== 'true') ||
          (selectedCategory === 'lowstock' && (Number(p.prd_stock_qty) || 0) > 0 && (Number(p.prd_stock_qty) || 0) < 10) ||
          (selectedCategory === 'outofstock' && (Number(p.prd_stock_qty) || 0) === 0) ||
          (selectedCategory === 'healthy' && (Number(p.prd_stock_qty) || 0) >= 10)
        
        // Price range filter
        const price = Number(p.prd_unit_price) || 0
        const matchesPrice = (!priceRange.min || price >= Number(priceRange.min)) &&
                            (!priceRange.max || price <= Number(priceRange.max))
        
        // Stock range filter
        const stock = Number(p.prd_stock_qty) || 0
        const matchesStock = (!stockRange.min || stock >= Number(stockRange.min)) &&
                            (!stockRange.max || stock <= Number(stockRange.max))
        
        return matchesSearch && matchesCategory && matchesPrice && matchesStock
      })
      .sort((a, b) => {
        const aVal = a[sortConfig.key] || ''
        const bVal = b[sortConfig.key] || ''
        if (sortConfig.direction === 'asc') {
          return aVal > bVal ? 1 : -1
        }
        return aVal < bVal ? 1 : -1
      })
  }, [products, searchTerm, selectedCategory, priceRange, stockRange, sortConfig])

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const toggleProductSelection = (productId) => {
    setSelectedProducts(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    )
  }

  const selectAll = () => {
    if (selectedProducts.length === filteredProducts.length) {
      setSelectedProducts([])
    } else {
      setSelectedProducts(filteredProducts.map(p => p.prd_product_id || p.id))
    }
  }

  const exportToCSV = () => {
    const headers = ['Product Name', 'Barcode', 'Price', 'Stock', 'Status', 'Total Value']
    const csvData = (selectedProducts.length > 0 
      ? products.filter(p => selectedProducts.includes(p.prd_product_id || p.id))
      : products
    ).map(p => {
      const unitInr = usdToLkr(Number(p.prd_unit_price) || 0).toFixed(2)
      const totalInr = usdToLkr((Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0)).toFixed(2)
      return [
        p.prd_product_name,
        p.prd_barcode,
        unitInr,
        p.prd_stock_qty,
        String(p.prd_IsActive || '').toLowerCase() === 'true' ? 'Active' : 'Inactive',
        totalInr
      ]
    })
    
    const csvContent = [headers, ...csvData]
      .map(row => row.join(','))
      .join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `products-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const getStockStatusColor = (stock) => {
    if (stock === 0) return 'text-red-600 bg-red-50 border-red-200'
    if (stock < 10) return 'text-orange-600 bg-orange-50 border-orange-200'
    if (stock < 50) return 'text-yellow-600 bg-yellow-50 border-yellow-200'
    return 'text-green-600 bg-green-50 border-green-200'
  }

  const getStockIcon = (stock) => {
    if (stock === 0) return <AlertTriangle className="w-4 h-4" />
    if (stock < 10) return <TrendingDown className="w-4 h-4" />
    if (stock < 50) return <Clock className="w-4 h-4" />
    return <CheckCircle className="w-4 h-4" />
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-24 w-24 border-4 border-indigo-200 border-t-indigo-600 mx-auto mb-4"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Package className="w-8 h-8 text-indigo-600 animate-pulse" />
            </div>
          </div>
          <p className="text-gray-600 font-medium">Loading your inventory...</p>
          <p className="text-sm text-gray-400 mt-1">Please wait</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Glassmorphism */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg flex items-center justify-center">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Products Report
                </h1>
                <p className="text-gray-500 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Comprehensive overview of your inventory analytics
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowStats(!showStats)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-2 shadow-sm"
              >
                {showStats ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showStats ? 'Hide Stats' : 'Show Stats'}
              </button>
              {/* <button
                onClick={printReport}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-2 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                Print
              </button> */}
              <button
                onClick={exportToCSV}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all shadow-lg shadow-indigo-500/30 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export {selectedProducts.length > 0 ? `Selected (${selectedProducts.length})` : 'CSV'}
              </button>
              <button
                onClick={loadProducts}
                className="p-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
                title="Refresh data"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Statistics Cards */}
          {showStats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-4 border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-600 font-medium">Total Products</p>
                    <p className="text-2xl font-bold text-gray-800">{statistics.total}</p>
                  </div>
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <Package className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <span className="text-green-600 bg-green-100 px-2 py-0.5 rounded-full">Active: {statistics.active}</span>
                  <span className="text-red-600 bg-red-100 px-2 py-0.5 rounded-full">Inactive: {statistics.inactive}</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl p-4 border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-600 font-medium">Total Stock</p>
                    <p className="text-2xl font-bold text-gray-800">{statistics.totalStock}</p>
                  </div>
                  <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                    <Archive className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <span className="text-green-600 bg-green-100 px-2 py-0.5 rounded-full">Healthy: {statistics.healthyStock}</span>
                  <span className="text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">Low: {statistics.lowStock}</span>
                  <span className="text-red-600 bg-red-100 px-2 py-0.5 rounded-full">Out: {statistics.outOfStock}</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl p-4 border border-purple-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-600 font-medium">Total Value</p>
                    <p className="text-2xl font-bold text-gray-800">{usdToFormattedLkr(statistics.totalValue)}</p>
                  </div>
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="mt-2 text-xs text-gray-600">
                  Avg: {usdToFormattedLkr(statistics.averagePrice)} / item
                </div>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-xl p-4 border border-orange-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-orange-600 font-medium">Price Distribution</p>
                    <p className="text-2xl font-bold text-gray-800">{statistics.priceRanges.medium}</p>
                  </div>
                  <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <span className="text-gray-600">Low: {statistics.priceRanges.low}</span>
                  <span className="text-gray-600">Med: {statistics.priceRanges.medium}</span>
                  <span className="text-gray-600">High: {statistics.priceRanges.high}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Advanced Filters */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span className="font-medium">Advanced Filters</span>
              {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            
            {(searchTerm || selectedCategory !== 'all' || priceRange.min || priceRange.max || stockRange.min || stockRange.max) && (
              <button
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('all')
                  setPriceRange({ min: '', max: '' })
                  setStockRange({ min: '', max: '' })
                  setDateRange('all')
                }}
                className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Clear all filters
              </button>
            )}
          </div>

          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, barcode, or category..."
                className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white min-w-[150px]"
              >
                <option value="all">All Products</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
                <option value="healthy">Healthy Stock (≥10)</option>
                <option value="lowstock">Low Stock (1-9)</option>
                <option value="outofstock">Out of Stock</option>
              </select>

              <div className="flex items-center gap-1 border-l border-gray-200 pl-2">
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2 rounded-lg transition-all ${
                    viewMode === 'table' 
                      ? 'bg-indigo-100 text-indigo-600 shadow-inner' 
                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <List className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all ${
                    viewMode === 'grid' 
                      ? 'bg-indigo-100 text-indigo-600 shadow-inner' 
                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Grid className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-100">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Price Range (LKR)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceRange.min}
                    onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceRange.max}
                    onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Stock Range</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={stockRange.min}
                    onChange={(e) => setStockRange(prev => ({ ...prev, min: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={stockRange.max}
                    onChange={(e) => setStockRange(prev => ({ ...prev, max: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Date Range</label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Quick Stats</label>
                <div className="flex gap-2">
                  <div className="flex-1 bg-gray-50 rounded-lg p-2 text-center">
                    <p className="text-xs text-gray-500">Filtered</p>
                    <p className="font-bold text-gray-800">{filteredProducts.length}</p>
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-lg p-2 text-center">
                    <p className="text-xs text-gray-500">Selected</p>
                    <p className="font-bold text-indigo-600">{selectedProducts.length}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <p className="text-sm text-gray-600 bg-white px-4 py-2 rounded-lg shadow-sm">
              Showing <span className="font-semibold text-indigo-600">{filteredProducts.length}</span> of{' '}
              <span className="font-semibold">{products.length}</span> products
            </p>
            
            {filteredProducts.length > 0 && (
              <button
                onClick={selectAll}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                {selectedProducts.length === filteredProducts.length ? 'Deselect All' : 'Select All'}
              </button>
            )}
          </div>

          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 bg-white px-3 py-1 rounded-lg shadow-sm"
            >
              <X className="w-3 h-3" />
              Clear search
            </button>
          )}
        </div>

        {/* Table View */}
        {viewMode === 'table' ? (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 w-10">
                      <input
                        type="checkbox"
                        checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0}
                        onChange={selectAll}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </th>
                    {['Product', 'Barcode', 'Price', 'Stock', 'Status', 'Total Value'].map((header, index) => (
                      <th
                        key={header}
                        onClick={() => handleSort(
                          index === 0 ? 'prd_product_name' :
                          index === 1 ? 'prd_barcode' :
                          index === 2 ? 'prd_unit_price' :
                          index === 3 ? 'prd_stock_qty' :
                          index === 4 ? 'prd_IsActive' : 'total_value'
                        )}
                        className="px-6 py-4 text-left text-sm font-semibold text-gray-700 cursor-pointer hover:bg-gray-200/50 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          {header}
                          {sortConfig.key === (
                            index === 0 ? 'prd_product_name' :
                            index === 1 ? 'prd_barcode' :
                            index === 2 ? 'prd_unit_price' :
                            index === 3 ? 'prd_stock_qty' :
                            index === 4 ? 'prd_IsActive' : 'total_value'
                          ) && (
                            <span className="text-xs">
                              {sortConfig.direction === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((p) => {
                    const totalValue = (Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0)
                    const isActive = String(p.prd_IsActive || p.prdIsActive || p.PRDisActive || '').toLowerCase() === 'true'
                    const productId = p.prd_product_id || p.id
                    const stock = Number(p.prd_stock_qty) || 0
                    
                    return (
                      <tr 
                        key={productId} 
                        className={`hover:bg-gray-50 transition-colors group ${
                          selectedProducts.includes(productId) ? 'bg-indigo-50/50' : ''
                        }`}
                      >
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedProducts.includes(productId)}
                            onChange={() => toggleProductSelection(productId)}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Package className="w-4 h-4 text-indigo-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">{p.prd_product_name}</div>
                              {p.prd_description && (
                                <div className="text-xs text-gray-400">{p.prd_description}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <code className="text-sm bg-gray-100 px-2 py-1 rounded text-gray-600 font-mono">
                            {p.prd_barcode}
                          </code>
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-800">
                          {usdToFormattedLkr(Number(p.prd_unit_price))}
                        </td>
                        <td className="px-6 py-4">
                          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStockStatusColor(stock)}`}>
                            {getStockIcon(stock)}
                            {stock}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 text-xs font-medium rounded-full inline-flex items-center gap-1 ${
                            isActive 
                              ? 'bg-green-100 text-green-700 border border-green-200' 
                              : 'bg-red-100 text-red-700 border border-red-200'
                          }`}>
                            {isActive ? <CheckCircle className="w-3 h-3" /> : <X className="w-3 h-3" />}
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-indigo-600">
                          {usdToFormattedLkr(totalValue)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Package className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-gray-800 font-medium text-lg mb-2">No products found</h3>
                <p className="text-gray-500 text-sm max-w-md mx-auto">
                  Try adjusting your search or filters to find what you're looking for
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedCategory('all')
                    setPriceRange({ min: '', max: '' })
                    setStockRange({ min: '', max: '' })
                  }}
                  className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((p) => {
              const totalValue = (Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0)
              const isActive = String(p.prd_IsActive || p.prdIsActive || p.PRDisActive || '').toLowerCase() === 'true'
              const productId = p.prd_product_id || p.id
              const stock = Number(p.prd_stock_qty) || 0
              
              return (
                <div 
                  key={productId} 
                  className={`bg-white rounded-2xl border ${
                    selectedProducts.includes(productId) 
                      ? 'border-indigo-300 ring-2 ring-indigo-200' 
                      : 'border-gray-200 hover:border-indigo-200'
                  } p-6 hover:shadow-xl transition-all group cursor-pointer`}
                  onClick={() => toggleProductSelection(productId)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Package className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(productId)}
                        onChange={() => {}}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <span className={`px-3 py-1 text-xs font-medium rounded-full inline-flex items-center gap-1 ${
                        isActive 
                          ? 'bg-green-100 text-green-700 border border-green-200' 
                          : 'bg-red-100 text-red-700 border border-red-200'
                      }`}>
                        {isActive ? <CheckCircle className="w-3 h-3" /> : <X className="w-3 h-3" />}
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-semibold text-gray-800 text-lg mb-2 group-hover:text-indigo-600 transition-colors">
                    {p.prd_product_name}
                  </h3>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Barcode:</span>
                      <code className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-mono text-xs">
                        {p.prd_barcode}
                      </code>
                    </div>
                    
                    {/* Category removed from report view */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Price:</span>
                      <span className="font-medium text-gray-800 text-lg">
                        {usdToFormattedLkr(Number(p.prd_unit_price))}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Stock:</span>
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStockStatusColor(stock)}`}>
                        {getStockIcon(stock)}
                        {stock} units
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Total Value</span>
                      <span className="text-xl font-bold text-indigo-600">
                        {usdToFormattedLkr(totalValue)}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Footer Summary with Quick Actions */}
        {filteredProducts.length > 0 && (
          <div className="mt-6 bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <Package className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Filtered Products</p>
                    <p className="font-bold text-gray-800">{filteredProducts.length}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <Archive className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total Stock</p>
                    <p className="font-bold text-gray-800">
                      {filteredProducts.reduce((sum, p) => sum + (Number(p.prd_stock_qty) || 0), 0)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Filtered Value</p>
                    <p className="font-bold text-purple-600">
                      {usdToFormattedLkr(filteredProducts.reduce((sum, p) => 
                        sum + (Number(p.prd_unit_price) || 0) * (Number(p.prd_stock_qty) || 0), 0
                      ))}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {selectedProducts.length > 0 && (
                  <>
                    <span className="text-sm text-gray-600">
                      {selectedProducts.length} item{selectedProducts.length > 1 ? 's' : ''} selected
                    </span>
                    <button
                      onClick={exportToCSV}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Export Selected
                    </button>
                  </>
                )}
                <button
                  onClick={loadProducts}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh Data
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Keep the printReport function from the original code
function printReport() {
  // ... (keep the original printReport function)
}