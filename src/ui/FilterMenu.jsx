import Menu, { MenuCheckboxItem, MenuGroupTitle, MenuItem, MenuSeparator } from './Menu'
import Chevron from './Chevron'
import s from './FilterMenu.module.css'

/**
 * 체크박스형 필터 드롭다운. 바깥 클릭·Esc·화살표 이동은 Menu가 이미 하므로 그대로 물려받고,
 * 여기서는 묶음과 체크 상태만 다룬다.
 *
 * 아무것도 고르지 않은 상태가 "전체"다. 별도의 전체 항목을 두면 그것과 개별 선택의
 * 관계를 또 설명해야 해서 오히려 헷갈린다.
 *
 * @param {object} props
 * @param {{ key: string, title: string, options: string[], selected: string[],
 *           onChange: (next: string[]) => void }[]} props.groups
 */
export default function FilterMenu({ groups }) {
  const activeCount = groups.reduce((sum, group) => sum + group.selected.length, 0)

  const toggle = (group, option) => (checked) => {
    group.onChange(
      checked ? [...group.selected, option] : group.selected.filter((item) => item !== option),
    )
  }

  const resetAll = () => groups.forEach((group) => group.onChange([]))

  return (
    <Menu
      trigger={(triggerProps) => (
        <button type="button" className={s.trigger} {...triggerProps}>
          필터
          {activeCount > 0 && <span className={s.count}>{activeCount}</span>}
          <Chevron />
        </button>
      )}
    >
      {groups.map((group, index) => (
        <div key={group.key}>
          {index > 0 && <MenuSeparator />}
          <MenuGroupTitle>{group.title}</MenuGroupTitle>
          {group.options.map((option) => (
            <MenuCheckboxItem
              key={option}
              checked={group.selected.includes(option)}
              onChange={toggle(group, option)}
            >
              {option}
            </MenuCheckboxItem>
          ))}
        </div>
      ))}

      {activeCount > 0 && (
        <>
          <MenuSeparator />
          <MenuItem onClick={resetAll}>필터 초기화</MenuItem>
        </>
      )}
    </Menu>
  )
}
