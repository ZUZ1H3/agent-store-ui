import { useState } from 'react'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import { Button, ErrorState, Field, FieldGrid, Modal } from '../../ui'
import { listSkillCategories } from './categoryApi'

/**
 * 스킬은 등록 폼이 없어 카테고리만 따로 지정하는 작은 모달.
 *
 * @param {object} props
 * @param {import('./api').Skill} props.entry
 * @param {(id: number, categoryId: number | null) => Promise<void>} props.onSubmit
 */
export default function SkillCategoryAssignModal({ entry, onClose, onSubmit }) {
  const { data: categories, loading, error } = useAsyncResource(listSkillCategories, [])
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
        <Field label="카테고리" htmlFor="skill-category" full>
          <select
            id="skill-category"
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
