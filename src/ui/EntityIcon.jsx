import { initial } from '../lib/format'
import s from './EntityIcon.module.css'

/**
 * base64 아이콘이 있으면 그림을, 없으면 이름 첫 글자를 보여준다.
 * 카드·상세·폼 세 곳이 같은 규칙을 쓰므로 data URL 조립도 여기서만 한다.
 *
 * @param {object} props
 * @param {string} [props.base64]
 * @param {string} [props.contentType]
 * @param {string} [props.name] 폴백에 쓸 이름
 * @param {'md'|'lg'} [props.size]
 */
export default function EntityIcon({ base64, contentType, name, size = 'md' }) {
  if (!base64) {
    return <div className={`${s.fallback} ${s[size]}`}>{initial(name)}</div>
  }

  return (
    <img
      className={`${s.image} ${s[size]}`}
      src={`data:${contentType || 'image/png'};base64,${base64}`}
      alt=""
    />
  )
}
