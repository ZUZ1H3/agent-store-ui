import { createContext, useContext } from 'react'

/**
 * @typedef {object} ConfirmOptions
 * @property {string} [title]
 * @property {string} message
 * @property {string} [confirmLabel]
 * @property {string} [cancelLabel]
 * @property {boolean} [danger] true면 확인 버튼이 빨간 solid로 (삭제 등 되돌릴 수 없는 동작)
 */

/** @type {React.Context<(options: ConfirmOptions) => Promise<boolean>>} */
export const ConfirmContext = createContext(() => Promise.resolve(false))

/**
 * window.confirm 대체. 디자인 시스템 모달로 확인창을 띄우고 결과를 Promise<boolean>으로 받는다.
 *
 * @example
 * const confirm = useConfirm()
 * const ok = await confirm({ message: `'${name}'을 삭제할까요?`, danger: true })
 * if (!ok) return
 */
export function useConfirm() {
  return useContext(ConfirmContext)
}
