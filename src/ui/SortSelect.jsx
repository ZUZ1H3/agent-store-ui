import Menu, { MenuRadioItem } from './Menu'
import Chevron from './Chevron'
import s from './SortSelect.module.css'

export default function SortSelect({ value, onChange, options }) {
  const current = options.find((option) => option.key === value)

  return (
    <Menu
      trigger={(triggerProps) => (

        <button
          type="button"
          className={s.trigger}
          aria-label={`정렬 기준: ${current?.label ?? ''}`}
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
