import s from './Button.module.css'

/**
 * 모든 버튼과 버튼처럼 보이는 링크의 단일 진입점.
 * as="a"로 넘기면 같은 외형의 <a>가 되므로 호출부가 스타일을 손댈 필요가 없다.
 *
 * @param {object} props
 * @param {'primary'|'secondary'|'outlined'|'subtle'|'ghost'|'danger'|'dangerSolid'|'close'} [props.variant]
 * @param {'sm'|'md'} [props.size]
 * @param {'button'|'a'} [props.as]
 */
export default function Button({
  variant = 'primary',
  size,
  as: Tag = 'button',
  className = '',
  children,
  ...rest
}) {
  const classes = [s.base, s[variant], size && s[size], className].filter(Boolean).join(' ')

  // 폼 안의 버튼이 의도치 않게 submit되는 사고를 막는다. submit이 필요하면 명시적으로 넘긴다.
  const typeProp = Tag === 'button' ? { type: rest.type ?? 'button' } : null

  return (
    <Tag className={classes} {...rest} {...typeProp}>
      {children}
    </Tag>
  )
}
