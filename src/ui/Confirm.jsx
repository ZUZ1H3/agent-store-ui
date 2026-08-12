import { useCallback, useRef, useState } from 'react'
import Button from './Button'
import Modal from './Modal'
import { ConfirmContext } from './ConfirmContext'
import s from './Confirm.module.css'

/**
 * 앱을 감싸서 useConfirm()을 쓸 수 있게 한다. window.confirm은 브라우저 기본 UI라
 * 디자인 시스템과 어긋나고 줄바꿈 이상의 서식도 줄 수 없어, 같은 역할을 Modal로 대체한다.
 */
export default function ConfirmProvider({ children }) {
  const [state, setState] = useState(null)
  // resolve는 렌더에 쓰이지 않으므로 상태로 두면 매번 새 함수 참조가 생겨 재렌더를 유발한다
  const resolveRef = useRef(null)

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      resolveRef.current = resolve
      setState(typeof options === 'string' ? { message: options } : options)
    })
  }, [])

  const settle = (result) => {
    resolveRef.current?.(result)
    resolveRef.current = null
    setState(null)
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {state && (
        <Modal
          title={state.title ?? '확인'}
          onClose={() => settle(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => settle(false)}>
                {state.cancelLabel ?? '취소'}
              </Button>
              <Button
                variant={state.danger ? 'dangerSolid' : 'primary'}
                onClick={() => settle(true)}
              >
                {state.confirmLabel ?? '확인'}
              </Button>
            </>
          }
        >
          <p className={s.message}>{state.message}</p>
        </Modal>
      )}
    </ConfirmContext.Provider>
  )
}
