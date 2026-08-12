import { useMemo, useState } from 'react'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import Page from '../../layout/Page'
import { matchesQuery } from '../../lib/search'
import { DEFAULT_SORT, SORT_OPTIONS, sortEntries } from '../../lib/sort'
import {
  Button,
  CardGrid,
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  SearchInput,
  SortSelect,
  useConfirm,
  useToast,
} from '../../ui'
import { deleteSkill, listSkills, uploadSkills } from './api'
import SkillCard from './SkillCard'
import SkillDetailModal from './SkillDetailModal'
import SkillUploadModal from './SkillUploadModal'

export default function SkillPage() {
  const { data: entries, loading, error, reload } = useAsyncResource(listSkills, [])
  const toast = useToast()
  const confirm = useConfirm()
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState(DEFAULT_SORT)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [detail, setDetail] = useState(null)

  const visible = useMemo(() => {
    const matched = entries.filter((entry) => matchesQuery(query, entry.name, entry.description))
    return sortEntries(matched, sortKey)
  }, [entries, query, sortKey])

  // 일부만 실패할 수 있어 결과를 모달에 그대로 넘긴다. 모달은 결과 화면을 보여주고
  // 사용자가 닫을 때까지 열려 있으므로 여기서 닫지 않는다.
  const submit = async (files) => {
    const result = await uploadSkills(files)
    await reload()
    if (result.successCount > 0) toast(`${result.successCount}개를 등록했습니다.`)
    return result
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
      action={<Button onClick={() => setUploadOpen(true)}>스킬 추가</Button>}
      toolbar={
        hasEntries && (
          <>
            <SearchInput value={query} onChange={setQuery} placeholder="이름 · 설명 검색" />
            <SortSelect value={sortKey} onChange={setSortKey} options={SORT_OPTIONS} />
          </>
        )
      }
    >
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
          title={`'${query}'와 맞는 스킬이 없습니다`}
          hint="이름과 설명으로 찾습니다."
          action={
            <Button variant="secondary" onClick={() => setQuery('')}>
              검색어 지우기
            </Button>
          }
        />
      )}

      {hasEntries && visible.length > 0 && (
        <CardGrid>
          {visible.map((entry) => (
            <SkillCard key={entry.id} entry={entry} onOpen={setDetail} onDelete={remove} />
          ))}
        </CardGrid>
      )}

      {detail && (
        <SkillDetailModal entry={detail} onClose={() => setDetail(null)} onDelete={remove} />
      )}

      {uploadOpen && <SkillUploadModal onClose={() => setUploadOpen(false)} onSubmit={submit} />}
    </Page>
  )
}
