import { BASE, request, qs } from './api'

export async function addProduct(payload) {
  const q = qs(payload)
  return request(`/Product/AddProduct?${q}`)
}

export async function getAllProducts() {
  const res = await request('/Product/GetAllProduct')
  // API returns { StatusCode, Result, ResultSet }
  if (res && res.ResultSet) return res.ResultSet
  return res
}

export async function getProductByBarcode(barcode) {
  const res = await request(`/Product/GetProductById?prd_barcode=${encodeURIComponent(barcode)}`)
  // sometimes returns wrapper object
  if (res && res.ResultSet && Array.isArray(res.ResultSet)) return res.ResultSet[0]
  // if it returns single object
  return res
}

export async function updateProductStatus(id, status) {
  // Try POST with form-encoded body first (safer). If the backend only accepts
  // GET with query params, fall back to that form.
  const body = qs({ prd_product_id: id, prd_status: status })
  try {
    return await request(`/Product/UpdateProductStatus`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
  } catch (err) {
    // Fallback to GET with query string (legacy behavior)
    return request(`/Product/UpdateProductStatus?prd_product_id=${id}&prd_status=${encodeURIComponent(status)}`)
  }
}

export async function updateProduct(payload) {
  // Send update as POST with form-encoded body so backend receives a POST request
  const body = qs(payload)
  return request(`/Product/UpdateProduct`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
}

// Extended update that supports optional file upload. If `file` is provided,
// send a POST with form-data (file field = 'file') to the same UpdateProduct URL.
export async function updateProductWithImage(payload, file) {
  const q = qs(payload)
  const url = `/Product/UpdateProduct?${q}`
  if (!file) {
    return request(url)
  }

  const form = new FormData()
  form.append('file', file)

  const res = await fetch(url, { method: 'POST', body: form })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  return res.text()
}

export async function reduceProductStock(product_id, qty) {
  return request(`/Product/ReduceProductStock?prd_stock_qty=${qty}&prd_product_id=${product_id}`)
}

// POST JSON variant - some backends accept JSON body like Postman
export async function reduceProductStockWithBody(product_id, qty, unit_type) {
  const url = `/Product/ReduceProductStock`
  const body = JSON.stringify({ prd_product_id: String(product_id), prd_stock_qty: String(qty), prd_unit_type: unit_type ? String(unit_type) : '' })
  const res = await fetch(`${BASE}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  return res.text()
}

export async function addProductWithImage(payload, file) {
  // payload: object with prd_... keys. Append payload fields to form-data
  const url = `/Product/ProductAddWithImage`
  const form = new FormData()
  if (payload) {
    Object.entries(payload).forEach(([k, v]) => {
      // ensure null/undefined become empty string and values are strings
      form.append(k, v == null ? '' : String(v))
    })
  }
  if (file) form.append('file', file)

  const res = await fetch(`${BASE}${url}`, { method: 'POST', body: form })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  return res.text()
}

export async function updateProductImage(productId, file) {
  // Endpoint expects form-data with field name 'file' and query param productId
  const url = `/Product/UpdateProductImage?productId=${encodeURIComponent(productId)}`
  const form = new FormData()
  if (file) form.append('file', file)

  const res = await fetch(`${BASE}${url}`, { method: 'POST', body: form })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  return res.text()
}
