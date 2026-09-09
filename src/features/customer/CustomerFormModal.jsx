import { useState } from 'react'
import { Button, ErrorState, Field, FieldGrid, Modal, SortSelect } from '../../ui'
import { blankToNull } from '../../lib/format'

/**
 * 고객사 등록/수정 모달. API 키는 서버가 발급/관리하므로 여기서 다루지 않는다.
 *
 * @param {object} props
 * @param {import('./types').Customer | null} props.customer null이면 등록
 * @param {(payload: object) => Promise<void>} props.onSubmit
 */
export default function CustomerFormModal({ customer, onClose, onSubmit }) {
  const isEdit = Boolean(customer)
  const [name, setName] = useState(customer?.name ?? '')
  const [active, setActive] = useState(customer?.active ?? true)
  const [memo, setMemo] = useState(customer?.memo ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('고객사명은 필수입니다.')
      return
    }

    setError(null)
    setSaving(true)
    try {
      await onSubmit({ name: name.trim(), active, memo: blankToNull(memo) })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title={isEdit ? '고객사 수정' : '고객사 등록'}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            취소
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? '저장 중…' : isEdit ? '수정' : '등록'}
          </Button>
        </>
      }
    >
      {error && <ErrorState title="저장하지 못했습니다." message={error} />}

      <FieldGrid>
        <Field label="고객사명" htmlFor="customer-name" required full>
          <input
            id="customer-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예: OO기업 사내망"
          />
        </Field>

        <Field
          label="사용 여부"
          htmlFor="customer-active"
          full
          hint="차단하면 이 고객사의 카탈로그 조회/다운로드가 즉시 거부됩니다."
        >
          <SortSelect
            id="customer-active"
            label="사용 여부"
            fullWidth
            value={active ? 'true' : 'false'}
            onChange={(value) => setActive(value === 'true')}
            options={[
              { key: 'true', label: '사용 중' },
              { key: 'false', label: '차단' },
            ]}
          />
        </Field>

        <Field label="메모" htmlFor="customer-memo" full>
          <textarea
            id="customer-memo"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="계약 정보, 담당자 등"
          />
        </Field>
      </FieldGrid>
    </Modal>
  )
}
