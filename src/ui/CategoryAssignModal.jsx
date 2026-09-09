import { useState } from 'react'
import { useAsyncResource } from '../hooks/useAsyncResource'
import Button from './Button'
import { ErrorState } from './states'
import Field, { FieldGrid } from './Field'
import Modal from './Modal'
import SortSelect from './SortSelect'

/**
 * 등록/수정 폼이 따로 없는 항목(MCP 번들, 스킬 등)의 카테고리만 지정하는 작은 모달.
 * MCP·스킬이 api만 바꿔서 공유한다.
 *
 * @param {object} props
 * @param {string} props.title 예: '카테고리 수정'
 * @param {string} props.selectId label htmlFor/select id에 쓸 고유 id
 * @param {() => Promise<{ id: number, name: string }[]>} props.listCategories
 * @param {{ categoryId?: number | null }} props.entry
 * @param {() => void} props.onClose
 * @param {(id: number, categoryId: number | null) => Promise<void>} props.onSubmit
 */
export default function CategoryAssignModal({ title, selectId, listCategories, entry, onClose, onSubmit }) {
  const { data: categories, loading, error } = useAsyncResource(listCategories, [])
  const [categoryId, setCategoryId] = useState(String(entry.categoryId ?? ''))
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
      title={title}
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
        <Field label="카테고리" htmlFor={selectId} full>
          <SortSelect
            id={selectId}
            label="카테고리"
            fullWidth
            value={categoryId}
            onChange={setCategoryId}
            disabled={loading}
            options={[
              { key: '', label: '기타' },
              ...categories.map((category) => ({ key: String(category.id), label: category.name })),
            ]}
          />
        </Field>
      </FieldGrid>
    </Modal>
  )
}
