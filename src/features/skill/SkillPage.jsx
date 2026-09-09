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
import { deleteSkill, listSkills, replaceSkill, updateSkillCategory, uploadSkills } from './api'
import {
  createSkillCategory,
  deleteSkillCategory,
  listSkillCategories,
  renameSkillCategory,
} from './categoryApi'
import SkillCard from './SkillCard'
import SkillDetailModal from './SkillDetailModal'
import SkillReplaceModal from './SkillReplaceModal'
import SkillUploadModal from './SkillUploadModal'

export default function SkillPage() {
  const { data: entries, loading, error, reload } = useAsyncResource(listSkills, [])
  const { data: categories, reload: reloadCategories } = useAsyncResource(listSkillCategories, [])
  const toast = useToast()
  const confirm = useConfirm()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState(CATEGORY_ALL)
  const [sortKey, setSortKey] = useState(DEFAULT_SORT)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [assigning, setAssigning] = useState(null)
  const [replacing, setReplacing] = useState(null)
  const [manageCategoriesOpen, setManageCategoriesOpen] = useState(false)

  const visible = useMemo(() => {
    const matched = entries.filter(
      (entry) =>
        matchesQuery(query, entry.name, entry.description) &&
        (categoryFilter === CATEGORY_ALL ||
          (categoryFilter === CATEGORY_UNCATEGORIZED
            ? !entry.categoryName
            : entry.categoryName === categoryFilter)),
    )
    return sortEntries(matched, sortKey)
  }, [entries, query, categoryFilter, sortKey])

  const filtersActive = categoryFilter !== CATEGORY_ALL

  // 카테고리 탭 건수는 검색어와 무관하게 전체 목록 기준으로 고정한다.
  const { counts, allCount, uncategorizedCount } = useMemo(() => categoryCounts(entries), [entries])

  const clearNarrowing = () => {
    setQuery('')
    setCategoryFilter(CATEGORY_ALL)
  }

  // 일부만 실패할 수 있어 결과를 모달에 그대로 넘긴다. 모달은 결과 화면을 보여주고
  // 사용자가 닫을 때까지 열려 있으므로 여기서 닫지 않는다.
  const submit = async (files, categoryId) => {
    const result = await uploadSkills(files, categoryId)
    await reload()
    if (result.successCount > 0) toast(`${result.successCount}개를 등록했습니다.`)
    return result
  }

  // 여기서 던진 에러는 교체 모달이 직접 표시하므로 잡지 않는다
  const replace = async (file) => {
    await replaceSkill(replacing.id, file)
    const name = replacing.name
    setReplacing(null)
    await reload()
    toast(`'${name}'을 교체했습니다.`)
  }

  // 여기서 던진 에러는 카테고리 지정 모달이 직접 표시하므로 잡지 않는다
  const assignCategory = async (id, categoryId) => {
    await updateSkillCategory(id, categoryId)
    setAssigning(null)
    await reload()
    toast('카테고리를 지정했습니다.')
  }

  const remove = async (entry) => {
    const confirmed = await confirm({
      title: '스킬 삭제',
      message: `'${entry.name}' 스킬을 삭제할까요?\nzip 파일도 함께 삭제됩니다.`,
      confirmLabel: '삭제',
      danger: true,
    })
    if (!confirmed) return

    try {
      await deleteSkill(entry.id)
      setDetail(null)
      await reload()
      toast(`'${entry.name}'을 삭제했습니다.`)
    } catch (err) {
      toast(err.message, 'danger')
    }
  }

  const hasEntries = !loading && !error && entries.length > 0

  return (
    <Page
      title="스킬"
      description="Deep Cowork에서 기본 제공하는 스킬 목록입니다."
      count={loading || error ? undefined : visible.length}
      action={
        <>
          <Button variant="secondary" onClick={() => setManageCategoriesOpen(true)}>
            카테고리 관리
          </Button>
          <Button onClick={() => setUploadOpen(true)}>스킬 추가</Button>
        </>
      }
      toolbar={
        hasEntries && (
          <>
            <SearchInput value={query} onChange={setQuery} placeholder="이름 · 설명 검색" />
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
        <ErrorState title="목록을 불러오지 못했습니다." message={error} onRetry={reload} />
      )}

      {!loading && !error && entries.length === 0 && (
        <EmptyState
          title="등록된 스킬이 없습니다"
          hint="SKILL.md가 담긴 zip을 올리면 이름과 설명을 자동으로 읽어옵니다."
          action={<Button onClick={() => setUploadOpen(true)}>스킬 추가</Button>}
        />
      )}

      {hasEntries && visible.length === 0 && (
        <EmptyState
          title={query ? `'${query}'와 맞는 스킬이 없습니다` : '조건에 맞는 스킬이 없습니다'}
          hint={
            filtersActive
              ? '검색어와 필터를 모두 만족하는 항목만 보여줍니다.'
              : '이름과 설명으로 찾습니다.'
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
            <SkillCard
              key={entry.id}
              entry={entry}
              onOpen={setDetail}
              onAssignCategory={setAssigning}
              onReplace={setReplacing}
              onDelete={remove}
            />
          ))}
        </CardGrid>
      )}

      {detail && <SkillDetailModal entry={detail} onClose={() => setDetail(null)} />}

      {replacing && (
        <SkillReplaceModal entry={replacing} onClose={() => setReplacing(null)} onSubmit={replace} />
      )}

      {assigning && (
        <CategoryAssignModal
          title="카테고리 수정"
          selectId="skill-category"
          listCategories={listSkillCategories}
          entry={assigning}
          onClose={() => setAssigning(null)}
          onSubmit={assignCategory}
        />
      )}

      {manageCategoriesOpen && (
        <CategoryManageModal
          title="스킬 카테고리 관리"
          entityLabel="스킬"
          placeholder="새 카테고리명 (예: 영업)"
          counts={counts}
          api={{
            list: listSkillCategories,
            create: createSkillCategory,
            rename: renameSkillCategory,
            remove: deleteSkillCategory,
          }}
          onClose={() => setManageCategoriesOpen(false)}
          onChange={async () => {
            await reloadCategories()
            await reload()
          }}
        />
      )}

      {uploadOpen && <SkillUploadModal onClose={() => setUploadOpen(false)} onSubmit={submit} />}
    </Page>
  )
}
