import { useState } from 'react'
import { Button, ErrorState, Field, Hint, Modal } from '../../ui'

/**
 * 기존 STDIO 번들 항목을 새 zip으로 교체하는 모달. 대상은 entry.id로 고정되므로
 * 새 zip 안 manifest.json의 name이 달라도 항목의 식별자(name)는 바뀌지 않는다.
 *
 * @param {object} props
 * @param {import('./types').CatalogEntry} props.entry
 * @param {(file: File) => Promise<void>} props.onSubmit
 */
export default function McpReplaceModal({ entry, onClose, onSubmit }) {
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const title = entry.displayName || entry.name

  const submit = async (e) => {
    e.preventDefault()
    if (!file) {
      setError('번들 파일을 선택해주세요.')
      return
    }

    setError(null)
    setSaving(true)
    try {
      await onSubmit(file)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title={`'${title}' 교체`}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            취소
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? '교체 중…' : '교체'}
          </Button>
        </>
      }
    >
      {error && <ErrorState title="교체할 수 없습니다." message={error} />}

      <Field
        label="새 번들 파일"
        htmlFor="mcp-replace-bundle"
        hint="zip 안 manifest.json의 name이 달라도 이 항목의 식별자(name)는 바뀌지 않습니다."
      >
        <input
          id="mcp-replace-bundle"
          type="file"
          accept=".mcpb,.dxt,.zip"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </Field>

      <Hint>내용·메타데이터·파일이 선택한 번들로 완전히 교체됩니다.</Hint>
    </Modal>
  )
}
