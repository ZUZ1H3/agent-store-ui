import { createContext, useContext } from 'react'

/** @type {React.Context<(message: string, variant?: 'success' | 'danger') => void>} */
export const ToastContext = createContext(() => {})

/**
 * 짧은 알림을 띄운다. 성공은 이것만 쓰고, 실패는 화면에 남아야 하므로
 * 폼처럼 문맥이 있는 곳에서는 ErrorState를 쓴다.
 *
 * @example const toast = useToast(); toast('등록했습니다')
 */
export function useToast() {
  return useContext(ToastContext)
}
