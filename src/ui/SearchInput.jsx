import s from './SearchInput.module.css'

/**
 * 목록 위에 놓는 검색 상자. 목록이 작아 서버를 다시 부르지 않고 화면에서 걸러낸다.
 *
 * @param {object} props
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {string} props.placeholder
 */
export default function SearchInput({ value, onChange, placeholder }) {
  return (
    <div className={s.wrap}>
      <input
        type="search"
        className={s.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button type="button" className={s.clear} onClick={() => onChange('')} aria-label="검색어 지우기">
          ×
        </button>
      )}
    </div>
  )
}
