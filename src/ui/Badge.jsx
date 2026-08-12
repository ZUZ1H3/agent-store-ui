import s from './Badge.module.css'

/**
 * @param {object} props
 * @param {'neutral'|'success'|'warning'|'accent'|'danger'} [props.variant]
 */
export default function Badge({ variant = 'neutral', children }) {
  return <span className={`${s.badge} ${s[variant]}`}>{children}</span>
}

/** 배지·칩을 가로로 늘어놓는 줄. 카드와 상세 모달이 같은 간격을 쓴다. */
export function BadgeRow({ children }) {
  return <div className={s.row}>{children}</div>
}

/** 식별자(툴 이름, 파일 이름)를 보여주는 고정폭 칩 */
export function Chip({ children }) {
  return <span className={s.chip}>{children}</span>
}
