import { useState } from 'react'
import { Button, ErrorState, Field, FieldGrid, Modal } from '../../ui'

/**
 * STDIO 번들 항목은 전체 수정 폼이 없어(command/args/env를 다룰 방법이 없다) 표시 이름만
 * 따로 고치는 작은 모달.
 *
 * @param {object} props
 * @param {import('./types').CatalogEntry} props.entry
 * @param {(id: number, displayName: string) => Promise<void>} props.onSubmit
 */
export default function McpDisplayNameModal({ entry, onClose, onSubmit }) {
  const [displayName, setDisplayName] = useState(entry.displayName || entry.name)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!displayName.trim()) {
      setError('표시 이름은 필수입니다.')
      return
    }

    setError(null)
    setSaving(true)
    try {
      await onSubmit(entry.id, displayName.trim())
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title="표시 이름 수정"
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            취소
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? '저장 중…' : '저장'}
          </Button>
        </>
      }
    >
      {error && <ErrorState title="저장하지 못했습니다." message={error} />}

      <FieldGrid>
        <Field label="표시 이름" htmlFor="mcp-display-name" required full hint="화면에 보이는 이름">
          <input
            id="mcp-display-name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            autoFocus
          />
        </Field>
      </FieldGrid>
    </Modal>
  )
}
