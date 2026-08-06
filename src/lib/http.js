// 개발 중에는 vite.config.js의 프록시가 /api를 8081로 넘겨주므로 상대 경로로 호출한다.

/**
 * @param {string} url
 * @param {RequestInit} [options]
 * @returns {Promise<any>} 본문이 없으면 null
 */
export async function request(url, options) {
  const res = await fetch(url, options)

  if (!res.ok) {
    // Spring Boot 4는 실패 시 RFC 7807(ProblemDetail) JSON을 준다. detail이 있으면 그걸 보여준다.
    let message = `요청 실패 (${res.status})`
    try {
      const body = await res.json()
      if (body.detail) message = body.detail
    } catch {
      // 본문이 JSON이 아니면 기본 메시지 유지
    }
    throw new Error(message)
  }

  // DELETE 등 본문이 없는 응답 처리
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

export const json = (method, payload) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
})
