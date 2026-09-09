import Menu, { MenuRadioItem } from './Menu'
import Chevron from './Chevron'
import s from './SortSelect.module.css'

/**
 * 라디오형(단일 선택) 드롭다운. 정렬·필터뿐 아니라 폼 안의 select 자리(카테고리 선택 등)에도
 * 쓴다 - 네이티브 select는 닫힌 트리거는 스타일을 입혀도 펼쳤을 때 옵션 목록이 브라우저
 * 기본 UI라 나머지 화면과 이질적으로 보인다. 체크박스형 다중 필터는 FilterMenu가 따로 맡는다.
 *
 * @param {object} props
 * @param {string} [props.label] aria-label 접두어. 예: "정렬 기준", "연결 방식", "카테고리"
 * @param {boolean} [props.fullWidth] 폼의 Field 안에 넣을 때처럼 한 줄을 다 채워야 할 때
 * @param {boolean} [props.disabled]
 * @param {string} [props.id] Field의 label htmlFor와 맞출 때(네이티브 select 대체용)
 */
export default function SortSelect({ value, onChange, options, label = '정렬 기준', fullWidth, disabled, id }) {
  const current = options.find((option) => option.key === value)

  return (
    <Menu
      className={fullWidth ? s.fullWrap : undefined}
      matchTriggerWidth={fullWidth}
      trigger={(triggerProps) => (

        <button
          type="button"
          id={id}
          className={[s.trigger, fullWidth && s.full].filter(Boolean).join(' ')}
          aria-label={`${label}: ${current?.label ?? ''}`}
          disabled={disabled}
          {...triggerProps}
        >
          {current?.label}
          <Chevron />
        </button>
      )}
    >
      {options.map((option) => (
        <MenuRadioItem
          key={option.key}
          checked={option.key === value}
          onSelect={() => onChange(option.key)}
        >
          {option.label}
        </MenuRadioItem>
      ))}
    </Menu>
  )
}
