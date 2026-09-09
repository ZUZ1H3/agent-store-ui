import { useMemo, useState } from 'react'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import Page from '../../layout/Page'
import { matchesQuery } from '../../lib/search'
import { CUSTOMER_SORT_OPTIONS, DEFAULT_CUSTOMER_SORT, sortEntries } from '../../lib/sort'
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
import ApiKeyRevealModal from './ApiKeyRevealModal'
import {
  createCustomer,
  deleteCustomer,
  listCustomers,
  regenerateApiKey,
  updateCustomer,
} from './api'
import CustomerCard from './CustomerCard'
import CustomerDetailModal from './CustomerDetailModal'
import CustomerFormModal from './CustomerFormModal'

export default function CustomerPage() {
  const { data: customers, loading, error, reload } = useAsyncResource(listCustomers, [])
  const toast = useToast()
  const confirm = useConfirm()
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState(DEFAULT_CUSTOMER_SORT)
  const [editing, setEditing] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  // 등록/재발급 직후 한 번만 보여주는 전체 API 키. { customerName, apiKey } | null
  const [revealedKey, setRevealedKey] = useState(null)

  const visible = useMemo(
    () => sortEntries(customers.filter((c) => matchesQuery(query, c.name, c.memo)), sortKey),
    [customers, query, sortKey],
  )

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (customer) => {
    setDetail(null)
    setEditing(customer)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
  }

  // 등록 시에는 응답에 전체 API 키가 담겨오므로 바로 보여준다
  const submit = async (payload) => {
    const wasEdit = Boolean(editing)
    const saved = wasEdit
      ? await updateCustomer(editing.id, payload)
      : await createCustomer(payload)
    closeForm()
    await reload()

    if (wasEdit) {
      toast('수정했습니다.')
      return
    }

    // 키를 못 받았는데 모달을 띄우면 빈 값만 보여주게 된다. 등록 자체는 성공했으므로
    // 알림으로 넘어가고, 키는 재발급으로 다시 받을 수 있다.
    if (saved?.apiKey) {
      setRevealedKey({ customerName: saved.name, apiKey: saved.apiKey })
    } else {
      toast('등록했습니다. API 키는 재발급으로 확인할 수 있습니다.')
    }
  }

  const regenerate = async (customer) => {
    const confirmed = await confirm({
      title: 'API 키 재발급',
      message: `'${customer.name}'의 API 키를 재발급할까요?\n기존 키는 즉시 무효화되며, 고객사 설정도 함께 교체해야 합니다.`,
      confirmLabel: '재발급',
      danger: true,
    })
    if (!confirmed) return

    try {
      const updated = await regenerateApiKey(customer.id)
      setDetail(null)
      await reload()

      if (updated?.apiKey) {
        setRevealedKey({ customerName: updated.name, apiKey: updated.apiKey })
      } else {
        toast('재발급했습니다.')
      }
    } catch (err) {
      toast(err.message, 'danger')
    }
  }

  const remove = async (customer) => {
    const confirmed = await confirm({
      title: '고객사 삭제',
      message: `'${customer.name}'을 삭제할까요?\n삭제 후에는 이 고객사의 API 키로 카탈로그를 호출할 수 없습니다.\n계약이 끝났을 뿐이라면 삭제 대신 '차단'을 권장합니다.`,
      confirmLabel: '삭제',
      danger: true,
    })
    if (!confirmed) return

    try {
      await deleteCustomer(customer.id)
      setDetail(null)
      await reload()
      toast(`'${customer.name}'을 삭제했습니다.`)
    } catch (err) {
      toast(err.message, 'danger')
    }
  }

  const hasCustomers = !loading && !error && customers.length > 0

  return (
    <Page
      title="API Key"
      description="Store를 사용하는 고객사 서버의 API key를 관리합니다."
      count={loading || error ? undefined : visible.length}
      action={<Button onClick={openCreate}>서버 등록</Button>}
      toolbar={
        hasCustomers && (
          <>
            <SearchInput value={query} onChange={setQuery} placeholder="검색" />
            <SortSelect value={sortKey} onChange={setSortKey} options={CUSTOMER_SORT_OPTIONS} />
          </>
        )
      }
    >
      {loading && <CardGridSkeleton />}

      {!loading && error && (
        <ErrorState
          title="목록을 불러오지 못했습니다."
          message={error}
          hint="agent-store가 8081 포트에 떠 있는지 확인해주세요."
          onRetry={reload}
        />
      )}

      {!loading && !error && customers.length === 0 && (
        <EmptyState
          title="등록된 고객사가 없습니다"
          hint="고객사를 등록하면 카탈로그 호출용 API 키가 자동으로 발급됩니다."
          action={<Button onClick={openCreate}>고객사 등록</Button>}
        />
      )}

      {hasCustomers && visible.length === 0 && (
        <EmptyState
          title={`'${query}'와 맞는 고객사가 없습니다`}
          hint="이름, 메모로 찾습니다."
          action={
            <Button variant="secondary" onClick={() => setQuery('')}>
              검색어 지우기
            </Button>
          }
        />
      )}

      {hasCustomers && visible.length > 0 && (
        <CardGrid>
          {visible.map((customer) => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              onOpen={setDetail}
              onEdit={openEdit}
              onRegenerateKey={regenerate}
              onDelete={remove}
            />
          ))}
        </CardGrid>
      )}

      {detail && (
        <CustomerDetailModal
          customer={detail}
          onClose={() => setDetail(null)}
          onEdit={openEdit}
          onRegenerateKey={regenerate}
        />
      )}

      {formOpen && (
        <CustomerFormModal customer={editing} onClose={closeForm} onSubmit={submit} />
      )}

      {revealedKey && (
        <ApiKeyRevealModal
          customerName={revealedKey.customerName}
          apiKey={revealedKey.apiKey}
          onClose={() => setRevealedKey(null)}
        />
      )}
    </Page>
  )
}
