import { useCallback, useEffect, useRef, useState } from 'react'
import { ToastContext } from './ToastContext'
import s from './Toast.module.css'

const VISIBLE_MS = 3200

let sequence = 0

/**
 * 앱을 감싸서 useToast()를 쓸 수 있게 한다.
 * 성공 피드백이 없어 사용자가 저장됐는지 확신할 수 없던 문제를 여기서 해결한다.
 */
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef([])

  const show = useCallback((message, variant = 'success') => {
    const id = ++sequence
    setToasts((prev) => [...prev, { id, message, variant }])

    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, VISIBLE_MS)
    timers.current.push(timer)
  }, [])

  // 언마운트 시 남은 타이머를 정리한다
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  return (
    <ToastContext.Provider value={show}>
      {children}

      {/* aria-live로 읽어주되, 초점을 훔치지 않는다 */}
      <div className={s.stack} role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`${s.toast} ${s[toast.variant]}`}>
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
