import { useMemo, useState } from 'react'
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
  FilterMenu,
  SearchInput,
  SortSelect,
  useConfirm,
  useToast,
} from '../../ui'
import {
  createCatalogEntry,
  deleteCatalogEntry,
  listCatalog,
  updateCatalogEntry,
  updateDisplayName,
  updateMcpCategory,
  uploadMcpBundles,
} from './api'
import { listMcpCategories } from './categoryApi'
import McpAddMenu from './McpAddMenu'
import McpBundleUploadModal from './McpBundleUploadModal'
import McpCard from './McpCard'
import McpCategoryAssignModal from './McpCategoryAssignModal'
import McpCategoryManageModal from './McpCategoryManageModal'
import McpDetailModal from './McpDetailModal'
import McpDisplayNameModal from './McpDisplayNameModal'
import McpFormModal from './McpFormModal'

export default function McpPage() {
  const { data: entries, loading, error, reload } = useAsyncResource(listCatalog, [])
  const { data: categories, reload: reloadCategories } = useAsyncResource(listMcpCategories, [])
  const toast = useToast()
  const confirm = useConfirm()
  const [query, setQuery] = useState('')
  // 빈 배열 = 전체. 아무것도 고르지 않은 상태가 곧 필터 없음이다.
  const [transports, setTransports] = useState([])
  const [authTypes, setAuthTypes] = useState([])
  const [categoryFilter, setCategoryFilter] = useState(CATEGORY_ALL)
  const [sortKey, setSortKey] = useState(DEFAULT_SORT)
  const [editing, setEditing] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [renaming, setRenaming] = useState(null)
  const [assigning, setAssigning] = useState(null)
  const [manageCategoriesOpen, setManageCategoriesOpen] = useState(false)

  // 검색 → 필터 → 정렬
  const visible = useMemo(() => {
    const matched = entries.filter(
      (entry) =>
        matchesQuery(query, entry.name, entry.displayName, entry.tagline, entry.developerName) &&
        (transports.length === 0 || transports.includes(entry.transport)) &&
        (authTypes.length === 0 || authTypes.includes(entry.authType)) &&
        (categoryFilter === CATEGORY_ALL ||
          (categoryFilter === CATEGORY_UNCATEGORIZED
            ? !entry.categoryName
            : entry.categoryName === categoryFilter)),
    )
    return sortEntries(matched, sortKey)
  }, [entries, query, transports, authTypes, categoryFilter, sortKey])

  const filtersActive = transports.length > 0 || authTypes.length > 0 || categoryFilter !== CATEGORY_ALL

  // 카테고리 탭 건수는 검색어·다른 필터와 무관하게 전체 목록 기준으로 고정한다.
  const { counts, allCount, uncategorizedCount } = useMemo(() => categoryCounts(entries), [entries])

  const clearNarrowing = () => {
    setQuery('')
    setTransports([])
    setAuthTypes([])
    setCategoryFilter(CATEGORY_ALL)
  }

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  // 세부 정보에서 수정을 누르면 세부 모달을 닫고 폼 모달로 넘긴다 (둘이 겹치지 않게)
  const openEdit = (entry) => {
    setDetail(null)
    setEditing(entry)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
  }

  // 여기서 던진 에러는 폼 모달이 직접 표시하므로 잡지 않는다
  const submit = async (payload) => {
    const wasEdit = Boolean(editing)
    await (editing ? updateCatalogEntry(editing.id, payload) : createCatalogEntry(payload))
    closeForm()
    await reload()
    toast(wasEdit ? '수정했습니다.' : '등록했습니다.')
  }

  // 여기서 던진 에러는 표시 이름 모달이 직접 표시하므로 잡지 않는다
  const renameDisplayName = async (id, displayName) => {
    await updateDisplayName(id, displayName)
    setRenaming(null)
    await reload()
    toast('표시 이름을 수정했습니다.')
  }

  // 여기서 던진 에러는 카테고리 지정 모달이 직접 표시하므로 잡지 않는다
  const assignCategory = async (id, categoryId) => {
    await updateMcpCategory(id, categoryId)
    setAssigning(null)
    await reload()
    toast('카테고리를 지정했습니다.')
  }

  // 여기서 던진 에러는 업로드 모달이 직접 표시하므로 잡지 않는다
  const submitBundles = async (files, categoryId) => {
    const result = await uploadMcpBundles(files, categoryId)
    await reload()
    if (result.successCount > 0) {
      toast(`${result.successCount}개 등록했습니다.`)
    }
    return result
  }

  const remove = async (entry) => {
    const label = entry.displayName || entry.name
    const confirmed = await confirm({
      title: 'MCP 삭제',
      message: `'${label}'을 삭제할까요?\n이미 이 MCP를 추가한 고객사의 카탈로그 연결 표시가 사라집니다.`,
      confirmLabel: '삭제',
      danger: true,
    })
    if (!confirmed) return

    try {
      await deleteCatalogEntry(entry.id)
      setDetail(null)
      await reload()
      toast(`'${label}'을 삭제했습니다.`)
    } catch (err) {
      toast(err.message, 'danger')
    }
  }

  const hasEntries = !loading && !error && entries.length > 0

  return (
    <Page
      title="MCP"
      description="Deep Cowork에서 기본 제공하는 MCP 목록입니다."
      count={loading || error ? undefined : visible.length}
      action={
        <>
          <Button variant="secondary" onClick={() => setManageCategoriesOpen(true)}>
            카테고리 관리
          </Button>
          <McpAddMenu onUrl={openCreate} onBundle={() => setUploadOpen(true)} />
        </>
      }
      toolbar={
        hasEntries && (
          <>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="이름 · 소개문 · 제공사 검색"
            />
            <FilterMenu
              groups={[
                {
                  key: 'transport',
                  title: '전송 방식',
                  options: ['HTTP', 'SSE', 'STDIO'],
                  selected: transports,
                  onChange: setTransports,
                },
                {
                  key: 'authType',
                  title: '인증 방식',
                  options: ['OAUTH', 'NONE', 'API_KEY'],
                  selected: authTypes,
                  onChange: setAuthTypes,
                },
              ]}
            />
            <SortSelect value={sortKey} onChange={setSortKey} options={SORT_OPTIONS} />
          </>
        )
      }
    >
      {hasEntries && categories.length > 0 && (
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

      {!loading && error && (
        <ErrorState
          title="목록을 불러오지 못했습니다."
          message={error}
          hint="agent-store가 8081 포트에 떠 있는지 확인해주세요."
          onRetry={reload}
        />
      )}

      {!loading && !error && entries.length === 0 && (
        <EmptyState
          title="등록된 MCP가 없습니다"
          hint="첫 항목을 등록하면 고객사 화면에 바로 나타납니다."
          action={<McpAddMenu onUrl={openCreate} onBundle={() => setUploadOpen(true)} />}
        />
      )}

      {hasEntries && visible.length === 0 && (
        <EmptyState
          title={query ? `'${query}'와 맞는 MCP가 없습니다` : '조건에 맞는 MCP가 없습니다'}
          hint={
            filtersActive
              ? '검색어와 필터를 모두 만족하는 항목만 보여줍니다.'
              : '이름, 소개문, 제공사로 찾습니다.'
          }
          action={
            <Button variant="secondary" onClick={clearNarrowing}>
              {filtersActive ? '검색어·필터 초기화' : '검색어 지우기'}
            </Button>
          }
        />
      )}

      {hasEntries && visible.length > 0 && (
        <CardGrid>
          {visible.map((entry) => (
            <McpCard
              key={entry.id}
              entry={entry}
              onOpen={setDetail}
              onEdit={openEdit}
              onRenameDisplayName={setRenaming}
              onAssignCategory={setAssigning}
              onDelete={remove}
            />
          ))}
        </CardGrid>
      )}

      {detail && (
        <McpDetailModal entry={detail} onClose={() => setDetail(null)} onEdit={openEdit} />
      )}

      {formOpen && <McpFormModal entry={editing} onClose={closeForm} onSubmit={submit} />}

      {renaming && (
        <McpDisplayNameModal
          entry={renaming}
          onClose={() => setRenaming(null)}
          onSubmit={renameDisplayName}
        />
      )}

      {assigning && (
        <McpCategoryAssignModal
          entry={assigning}
          onClose={() => setAssigning(null)}
          onSubmit={assignCategory}
        />
      )}

      {manageCategoriesOpen && (
        <McpCategoryManageModal
          onClose={() => setManageCategoriesOpen(false)}
          onChange={async () => {
            await reloadCategories()
            await reload()
          }}
        />
      )}

      {uploadOpen && (
        <McpBundleUploadModal onClose={() => setUploadOpen(false)} onSubmit={submitBundles} />
      )}
    </Page>
  )
}
