import { json, request } from '../../lib/http'

const BASE = '/api/admin/customer'

/** @returns {Promise<import('./types').Customer[]>} apiKey는 마스킹되어 온다 */
export function listCustomers() {
  return request(BASE)
}

/** 응답의 apiKey는 이번 한 번만 평문으로 온다 - 화면에서 바로 보여주고 넘어가야 한다. */
export function createCustomer(payload) {
  return request(BASE, json('POST', payload))
}

export function updateCustomer(id, payload) {
  return request(`${BASE}/${id}`, json('PUT', payload))
}

/** 응답의 apiKey는 이번 한 번만 평문으로 온다. */
export function regenerateApiKey(id) {
  return request(`${BASE}/${id}/regenerate-key`, { method: 'POST' })
}

export function deleteCustomer(id) {
  return request(`${BASE}/${id}`, { method: 'DELETE' })
}

/** @returns {Promise<import('./types').ActivityLogEntry[]>} 최신순 */
export function listActivity(customerId) {
  return request(`${BASE}/${customerId}/activity`)
}
