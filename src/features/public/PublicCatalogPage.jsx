import { useEffect, useMemo, useState } from 'react'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import Page from '../../layout/Page'
import { categoryCounts } from '../../lib/categoryCounts'
import { matchesQuery } from '../../lib/search'
import { DEFAULT_SORT, SORT_OPTIONS, sortEntries } from '../../lib/sort'
import {
  Button,
  CardGrid,
  CardGridSkeleton,
  CATEGORY_ALL,
  CATEGORY_UNCATEGORIZED,
  CategoryFilterBar,
  EmptyState,
  ErrorState,
  SearchInput,
  SortSelect,
} from '../../ui'
import { listPublicMcp, listPublicSkills } from './api'
import PublicMcpCard from './PublicMcpCard'
import PublicMcpDetailModal from './PublicMcpDetailModal'
import PublicSkillCard from './PublicSkillCard'
import PublicSkillDetailModal from './PublicSkillDetailModal'
import s from './Public.module.css'

const TABS = [
  { key: 'mcp', label: 'MCP' },
  { key: 'skill', label: '스킬' },
]

/**
 * 로그인 없이 누구나(내부 직원, 고객사) MCP/스킬 목록을 훑어보는 화면.
 * 추가/수정/삭제는 없다 - 관리는 로그인한 관리자 화면(App.jsx의 기본 라우트)에서만 한다.
 */
export default function PublicCatalogPage() {
  const [tab, setTab] = useState('mcp')
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState(CATEGORY_ALL)
  const [sortKey, setSortKey] = useState(DEFAULT_SORT)
  const [detail, setDetail] = useState(null)

  const mcp = useAsyncResource(listPublicMcp, [])
  const skill = useAsyncResource(listPublicSkills, [])
  const { data: entries, loading, error } = tab === 'mcp' ? mcp : skill

  // 로그인 없이 보는 화면이라 관리용 카테고리 API(/api/admin/**)는 못 부른다 - 지금 목록에
  // 실제로 쓰이고 있는 카테고리만 뽑아 필터 탭을 구성한다 (건수 0인 카테고리는 자연히 안 보임).
  const categories = useMemo(() => {
    const names = [...new Set(entries.map((entry) => entry.categoryName).filter(Boolean))]
    return names.sort((a, b) => a.localeCompare(b, 'ko')).map((name) => ({ id: name, name }))
  }, [entries])

  const { counts, allCount, uncategorizedCount } = useMemo(() => categoryCounts(entries), [entries])

  const visible = useMemo(() => {
    const matched = entries.filter(
      (entry) =>
        (tab === 'mcp'
          ? matchesQuery(query, entry.name, entry.displayName, entry.tagline, entry.developerName)
          : matchesQuery(query, entry.name, entry.description)) &&
        (categoryFilter === CATEGORY_ALL ||
          (categoryFilter === CATEGORY_UNCATEGORIZED
            ? !entry.categoryName
            : entry.categoryName === categoryFilter)),
    )
    return sortEntries(matched, sortKey)
  }, [entries, query, categoryFilter, sortKey, tab])

  const changeTab = (key) => {
    setTab(key)
    setQuery('')
    setCategoryFilter(CATEGORY_ALL)
    setDetail(null)
  }

  // 탭마다 카테고리 목록이 다르므로(MCP 카테고리 ≠ 스킬 카테고리), 목록이 바뀌어 이전 탭에서
  // 고른 카테고리가 새 탭에 없으면 "전체"로 되돌린다.
  useEffect(() => {
    if (categoryFilter === CATEGORY_ALL || categoryFilter === CATEGORY_UNCATEGORIZED) return
    if (!categories.some((c) => c.name === categoryFilter)) setCategoryFilter(CATEGORY_ALL)
  }, [categories, categoryFilter])

  return (
    <>
      <header className={s.header}>
        <div className={s.logo}>
          <img className={s.logoMark} src="/deep-cowork.png" alt="" />
          Deep Cowork Agent
        </div>
        <nav className={s.tabs}>
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={s.tab}
              aria-current={tab === t.key ? 'page' : undefined}
              onClick={() => changeTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className={s.account}>
          <Button variant="outlined" size="sm" onClick={() => (window.location.hash = '#/admin')}>
            관리자 로그인
          </Button>
        </div>
      </header>

      <Page
        title={tab === 'mcp' ? 'MCP' : '스킬'}
        description="Deep Cowork에서 기본 제공하는 목록입니다. 조회만 가능합니다."
        count={loading || error ? undefined : visible.length}
        toolbar={
          <>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder={tab === 'mcp' ? '이름 · 소개문 · 제공사 검색' : '이름 · 설명 검색'}
            />
            <SortSelect value={sortKey} onChange={setSortKey} options={SORT_OPTIONS} />
          </>
        }
      >
        {!loading && !error && categories.length > 0 && (
          <CategoryFilterBar
            categories={categories}
            selected={categoryFilter}
            onChange={setCategoryFilter}
            counts={counts}
            allCount={allCount}
            uncategorizedCount={uncategorizedCount}
          />
        )}

        {loading && <CardGridSkeleton />}

        {!loading && error && <ErrorState title="목록을 불러오지 못했습니다." message={error} />}

        {!loading && !error && visible.length === 0 && (
          <EmptyState title={query ? `'${query}'와 맞는 항목이 없습니다` : '등록된 항목이 없습니다'} />
        )}

        {!loading && !error && visible.length > 0 && (
          <CardGrid>
            {visible.map((entry) =>
              tab === 'mcp' ? (
                <PublicMcpCard key={entry.name} entry={entry} onOpen={setDetail} />
              ) : (
                <PublicSkillCard key={entry.name} entry={entry} onOpen={setDetail} />
              ),
            )}
          </CardGrid>
        )}

        {detail &&
          (tab === 'mcp' ? (
            <PublicMcpDetailModal entry={detail} onClose={() => setDetail(null)} />
          ) : (
            <PublicSkillDetailModal entry={detail} onClose={() => setDetail(null)} />
          ))}
      </Page>
    </>
  )
}
