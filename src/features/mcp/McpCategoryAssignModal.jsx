import { useState } from 'react'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import { Button, ErrorState, Field, FieldGrid, Modal } from '../../ui'
import { listMcpCategories } from './categoryApi'

/**
 * STDIO 번들 항목처럼 등록/수정 폼이 없는 MCP의 카테고리만 지정하는 작은 모달
 * (McpDisplayNameModal과 같은 패턴).
 *
 * @param {object} props
 * @param {import('./types').CatalogEntry} props.entry
 * @param {(id: number, categoryId: number | null) => Promise<void>} props.onSubmit
 */
export default function McpCategoryAssignModal({ entry, onClose, onSubmit }) {
  const { data: categories, loading, error } = useAsyncResource(listMcpCategories, [])
  const [categoryId, setCategoryId] = useState(entry.categoryId ?? '')
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setSubmitError(null)
    setSaving(true)
    try {
      await onSubmit(entry.id, categoryId === '' ? null : Number(categoryId))
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title="카테고리 지정"
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            취소
          </Button>
          <Button type="submit" disabled={saving || loading}>
            {saving ? '저장 중…' : '저장'}
          </Button>
        </>
      }
    >
      {submitError && <ErrorState title="저장하지 못했습니다." message={submitError} />}
      {error && <ErrorState title="카테고리 목록을 불러오지 못했습니다." message={error} />}

      <FieldGrid>
        <Field label="카테고리" htmlFor="mcp-category" full>
          <select
            id="mcp-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={loading}
          >
            <option value="">기타</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
      </FieldGrid>
    </Modal>
  )
}
