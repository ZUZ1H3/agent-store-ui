import { useState } from 'react'
import { Button, ErrorState, Field, Hint, Modal } from '../../ui'

/**
 * 기존 스킬을 새 zip으로 교체하는 모달. 대상은 entry.id로 고정되므로
 * 새 zip 안 SKILL.md의 name이 달라도 스킬의 식별자(name)는 바뀌지 않는다.
 *
 * @param {object} props
 * @param {import('./api').Skill} props.entry
 * @param {(file: File) => Promise<void>} props.onSubmit
 */
export default function SkillReplaceModal({ entry, onClose, onSubmit }) {
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!file) {
      setError('zip 파일을 선택해주세요.')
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
      title={`'${entry.name}' 교체`}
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
        label="새 zip 파일"
        htmlFor="skill-replace-zip"
        hint="zip 안 SKILL.md의 이름이 달라도 이 스킬의 식별자(name)는 바뀌지 않습니다."
      >
        <input
          id="skill-replace-zip"
          type="file"
          accept=".zip"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </Field>

      <Hint>내용·설명·파일이 선택한 zip으로 완전히 교체됩니다.</Hint>
    </Modal>
  )
}
