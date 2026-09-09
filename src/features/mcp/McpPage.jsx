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
  CategoryAssignModal,
  CategoryFilterBar,
  CategoryManageModal,
  EmptyState,
  ErrorState,
  SearchInput,
  SortSelect,
  useConfirm,
  useToast,
} from '../../ui'
import {
  createCatalogEntry,
  deleteCatalogEntry,
  listCatalog,
  replaceMcpBundle,
  updateCatalogEntry,
  updateDisplayName,
  updateMcpCategory,
  uploadMcpBundles,
} from './api'
import {
  createMcpCategory,
  deleteMcpCategory,
  listMcpCategories,
  renameMcpCategory,
} from './categoryApi'
import McpAddMenu from './McpAddMenu'
import McpBundleUploadModal from './McpBundleUploadModal'
import McpCard from './McpCard'
import McpDetailModal from './McpDetailModal'
import McpDisplayNameModal from './McpDisplayNameModal'
import McpFormModal from './McpFormModal'
import McpReplaceModal from './McpReplaceModal'

// STDIO는 로컬 프로세스로 직접 실행하는 서버, HTTP/SSE는 네트워크 너머의 원격 서버에 접속하는
// 방식이다(MCP 생태계에서도 이 둘을 remote/local로 구분한다). 인증 방식까지 세분화해서
// 보여줄 필요는 없어 이 둘로만 구분한다.
function connectionTypeOf(entry) {
  return entry.transport === 'STDIO' ? '로컬' : '원격'
}

// 값 하나만 고르는 단순 필터라 정렬처럼 라디오형 드롭다운으로 둔다(체크박스 다중 선택 아님).
const CONNECTION_OPTIONS = [
  { key: 'all', label: '전체' },
  { key: '원격', label: '원격' },
  { key: '로컬', label: '로컬' },
]

export default function McpPage() {
  const { data: entries, loading, error, reload } = useAsyncResource(listCatalog, [])
  const { data: categories, reload: reloadCategories } = useAsyncResource(listMcpCategories, [])
  const toast = useToast()
  const confirm = useConfirm()
  const [query, setQuery] = useState('')
  // 전송 방식·인증 방식은 관리자가 구분해서 볼 일이 없어 "원격(HTTP/SSE)/로컬(STDIO)" 하나로 퉁친다.
  const [connectionFilter, setConnectionFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState(CATEGORY_ALL)
  const [sortKey, setSortKey] = useState(DEFAULT_SORT)
  const [editing, setEditing] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [renaming, setRenaming] = useState(null)
  const [assigning, setAssigning] = useState(null)
  const [replacing, setReplacing] = useState(null)
  const [manageCategoriesOpen, setManageCategoriesOpen] = useState(false)

  // 검색 → 필터 → 정렬
  const visible = useMemo(() => {
    const matched = entries.filter(
      (entry) =>
        matchesQuery(query, entry.name, entry.displayName, entry.tagline, entry.developerName) &&
        (connectionFilter === 'all' || connectionTypeOf(entry) === connectionFilter) &&
        (categoryFilter === CATEGORY_ALL ||
          (categoryFilter === CATEGORY_UNCATEGORIZED
            ? !entry.categoryName
            : entry.categoryName === categoryFilter)),
    )
    return sortEntries(matched, sortKey)
  }, [entries, query, connectionFilter, categoryFilter, sortKey])

  const filtersActive = connectionFilter !== 'all' || categoryFilter !== CATEGORY_ALL

  // 카테고리 탭 건수는 검색어·다른 필터와 무관하게 전체 목록 기준으로 고정한다.
  const { counts, allCount, uncategorizedCount } = useMemo(() => categoryCounts(entries), [entries])

  const clearNarrowing = () => {
    setQuery('')
    setConnectionFilter('all')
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

  // 여기서 던진 에러는 교체 모달이 직접 표시하므로 잡지 않는다
  const replaceBundle = async (file) => {
    const label = replacing.displayName || replacing.name
    await replaceMcpBundle(replacing.id, file)
    setReplacing(null)
    await reload()
    toast(`'${label}'을 교체했습니다.`)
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
            <SortSelect
              value={connectionFilter}
              onChange={setConnectionFilter}
              options={CONNECTION_OPTIONS}
              label="연결 방식"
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
              onReplace={setReplacing}
              onDelete={remove}
            />
          ))}
        </CardGrid>
      )}

      {detail && (
        <McpDetailModal entry={detail} onClose={() => setDetail(null)} onEdit={openEdit} />
      )}

      {formOpen && <McpFormModal entry={editing} onClose={closeForm} onSubmit={submit} />}

      {replacing && (
        <McpReplaceModal entry={replacing} onClose={() => setReplacing(null)} onSubmit={replaceBundle} />
      )}

      {renaming && (
        <McpDisplayNameModal
          entry={renaming}
          onClose={() => setRenaming(null)}
          onSubmit={renameDisplayName}
        />
      )}

      {assigning && (
        <CategoryAssignModal
          title="카테고리 수정"
          selectId="mcp-category"
          listCategories={listMcpCategories}
          entry={assigning}
          onClose={() => setAssigning(null)}
          onSubmit={assignCategory}
        />
      )}

      {manageCategoriesOpen && (
        <CategoryManageModal
          title="MCP 카테고리 관리"
          entityLabel="MCP"
          placeholder="새 카테고리명 (예: 협업/생산성)"
          counts={counts}
          api={{
            list: listMcpCategories,
            create: createMcpCategory,
            rename: renameMcpCategory,
            remove: deleteMcpCategory,
          }}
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
