import s from './Page.module.css'

/**
 * 목록 페이지의 공통 골격: 제목 · 설명 · 우측 상단 동작 · 본문.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.description
 * @param {number} [props.count] 제목 옆에 붙는 항목 수. 불러오는 중에는 넘기지 않는다.
 * @param {React.ReactNode} [props.action] 우측 상단 버튼
 * @param {React.ReactNode} [props.toolbar] 제목 아래 줄 (검색 등)
 */
export default function Page({ title, description, count, action, toolbar, children }) {
  return (
    <main className={s.page}>
      <div className={s.head}>
        <div>
          <h1>
            {title}
            {count !== undefined && <span className={s.count}>{count}개</span>}
          </h1>
          <p className={s.sub}>{description}</p>
        </div>
        {action && <div className={s.actions}>{action}</div>}
      </div>

      {toolbar && <div className={s.toolbar}>{toolbar}</div>}

      {children}
    </main>
  )
}
