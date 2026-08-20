import s from './CategoryFilterBar.module.css'

// 화면(서버) 어디에도 실제 카테고리명으로 쓰이지 않을 값으로 골라 "전체"·"기타"를
// 실제 카테고리명과 절대 헷갈리지 않게 한다.
export const ALL = '__ALL__'
export const UNCATEGORIZED = '__UNCATEGORIZED__'

/**
 * 카테고리 단일 선택 필터 - [전체 (n)] [카테고리 (n) …] [기타 (n)] 탭 형태로 목록 위에 둔다.
 * FilterMenu(체크박스 다중 선택)와 달리 한 번에 하나만 고른다 - 카테고리는 서로 배타적으로
 * 보는 경우가 많아, 여러 개를 조합해서 보는 일이 드물기 때문이다.
 *
 * 건수는 검색어·다른 필터와 무관하게 "전체 목록" 기준으로 고정한다. 검색 중에 숫자가
 * 매번 바뀌면 카테고리 자체의 크기를 가늠하기 어려워진다.
 *
 * @param {object} props
 * @param {{ id: number, name: string }[]} props.categories
 * @param {string} props.selected ALL | UNCATEGORIZED | 카테고리명
 * @param {(next: string) => void} props.onChange
 * @param {Record<string, number>} props.counts 카테고리명 → 건수
 * @param {number} props.allCount
 * @param {number} props.uncategorizedCount
 */
export default function CategoryFilterBar({
  categories,
  selected,
  onChange,
  counts,
  allCount,
  uncategorizedCount,
}) {
  return (
    <div className={s.bar} role="tablist" aria-label="카테고리 필터">
      <button
        type="button"
        role="tab"
        aria-selected={selected === ALL}
        className={[s.pill, selected === ALL && s.active].filter(Boolean).join(' ')}
        onClick={() => onChange(ALL)}
      >
        전체 <span className={s.count}>{allCount}</span>
      </button>

      {categories.map((category) => (
        <button
          key={category.id ?? category.name}
          type="button"
          role="tab"
          aria-selected={selected === category.name}
          className={[s.pill, selected === category.name && s.active].filter(Boolean).join(' ')}
          onClick={() => onChange(category.name)}
        >
          {category.name} <span className={s.count}>{counts[category.name] ?? 0}</span>
        </button>
      ))}

      <button
        type="button"
        role="tab"
        aria-selected={selected === UNCATEGORIZED}
        className={[s.pill, selected === UNCATEGORIZED && s.active].filter(Boolean).join(' ')}
        onClick={() => onChange(UNCATEGORIZED)}
      >
        기타 <span className={s.count}>{uncategorizedCount}</span>
      </button>
    </div>
  )
}
