import Button from './Button'
import s from './states.module.css'

/* 목록의 세 가지 비어 있는 상태. 페이지마다 문구가 다르므로 한 덩어리 컴포넌트로
   묶지 않고 작은 조각으로 나눠, 페이지가 직접 조합하게 한다. */

/**
 * @param {object} props
 * @param {string} [props.label]
 * @param {boolean} [props.compact] 모달 안처럼 좁은 자리용
 */
export function Loading({ label = '불러오는 중…', compact }) {
  return <div className={[s.loading, compact && s.compact].filter(Boolean).join(' ')}>{label}</div>
}

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.message] 서버가 준 원문 메시지
 * @param {string} [props.hint] 해결 방법 안내
 * @param {() => void} [props.onRetry]
 */
export function ErrorState({ title, message, hint, onRetry }) {
  return (
    <div className={s.error} role="alert">
      <strong className={s.errorTitle}>{title}</strong>
      {message && <p>{message}</p>}
      {hint && <p className={s.errorHint}>{hint}</p>}
      {onRetry && (
        <Button variant="secondary" className={s.errorAction} onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  )
}

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.hint]
 * @param {React.ReactNode} [props.action] 여기서 바로 할 수 있는 일. 글로만 안내하지 않는다.
 */
export function EmptyState({ title, hint, action }) {
  return (
    <div className={s.empty}>
      <div className={s.emptyTitle}>{title}</div>
      {hint && <p className={s.emptyHint}>{hint}</p>}
      {action && <div className={s.emptyAction}>{action}</div>}
    </div>
  )
}
