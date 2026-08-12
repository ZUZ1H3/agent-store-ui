import s from './Field.module.css'

/**
 * label · 컨트롤 · hint 묶음. 컨트롤 자체는 호출부가 children으로 넘기고
 * 외형은 base.css의 요소 규칙이 담당하므로, 어떤 컨트롤이 와도 모양이 같다.
 *
 * @param {object} props
 * @param {string} props.label
 * @param {string} [props.htmlFor] 없으면 label을 감싸는 형태가 된다(파일 선택 등)
 * @param {string} [props.hint]
 * @param {boolean} [props.required]
 * @param {boolean} [props.full] 격자 한 줄을 다 쓴다
 */
export default function Field({ label, htmlFor, hint, required, full, children }) {
  return (
    <div className={[s.field, full && s.full].filter(Boolean).join(' ')}>
      <label className={s.label} htmlFor={htmlFor}>
        {label}
        {required && <span className={s.required}> *</span>}
      </label>
      {children}
      {hint && <span className={s.hint}>{hint}</span>}
    </div>
  )
}

export function FieldGrid({ children }) {
  return <div className={s.grid}>{children}</div>
}

/** 격자 안에서 구획을 나누는 제목 */
export function FieldSection({ children }) {
  return <div className={s.section}>{children}</div>
}

/** 컨트롤 여러 개를 한 줄에 놓을 때 (아이콘 미리보기 + 파일 선택 + 제거 버튼) */
export function FieldRow({ children }) {
  return <div className={s.row}>{children}</div>
}

export function Hint({ children }) {
  return <p className={s.hint}>{children}</p>
}

export function FieldError({ children }) {
  return <p className={s.error}>{children}</p>
}
