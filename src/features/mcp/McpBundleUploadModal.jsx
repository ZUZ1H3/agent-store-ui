import { useState } from 'react'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import { formatSize } from '../../lib/format'
import {
  Badge,
  BadgeRow,
  Button,
  Chip,
  ErrorState,
  Field,
  FieldGrid,
  Hint,
  Modal,
  Row,
  Rows,
  Section,
} from '../../ui'
import { listMcpCategories } from './categoryApi'

/**
 * STDIO MCP 번들(.mcpb/.dxt) 업로드 모달. 여러 개를 한 번에 올릴 수 있다.
 *
 * URL 등록 폼(McpFormModal)과 달리 입력 폼이 없다. 이름/설명/버전은 zip 안
 * manifest.json에서 서버가 직접 뽑기 때문이다(관리자가 손으로 적으면 실제 파일 내용과
 * 어긋날 수 있다). 스킬 업로드 모달과 같은 구조.
 *
 * 카테고리는 여기서 고른 값 하나가 이번에 올리는 파일 전체에 똑같이 적용된다.
 * 항목별로 다르게 주고 싶으면 업로드 후 카드 메뉴의 "카테고리 지정"으로 바꾸면 된다.
 *
 * @param {object} props
 * @param {(files: File[], categoryId: number | null) => Promise<object>} props.onSubmit
 */
export default function McpBundleUploadModal({ onClose, onSubmit }) {
  const { data: categories } = useAsyncResource(listMcpCategories, [])
  const [files, setFiles] = useState([])
  const [categoryId, setCategoryId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const submit = async (e) => {
    e.preventDefault()

    if (files.length === 0) {
      setError('.mcpb/.dxt 파일을 선택해주세요.')
      return
    }

    setError(null)
    setSaving(true)
    try {
      // 일부만 실패할 수 있으므로 결과를 받아 화면에 표시한다
      setResult(await onSubmit(files, categoryId === '' ? null : Number(categoryId)))
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // 업로드를 끝낸 뒤에는 결과만 보여준다 (실패한 파일이 뭔지 확인하고 닫을 수 있게)
  if (result) return <UploadResult result={result} onClose={onClose} />

  const totalSize = files.reduce((sum, file) => sum + file.size, 0)

  return (
    <Modal
      title="STDIO MCP 번들 업로드"
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            취소
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? '업로드 중…' : `업로드${files.length > 1 ? ` (${files.length}개)` : ''}`}
          </Button>
        </>
      }
    >
      {error && <ErrorState title="업로드할 수 없습니다." message={error} />}

      <Field
        label="MCP 번들 파일 (.mcpb/.dxt, 여러 개 선택 가능)"
        htmlFor="mcp-bundle"
        hint="zip 안에 manifest.json이 있어야 합니다. 이름/설명/버전은 그 파일에서 자동으로 읽어옵니다."
      >
        <input
          id="mcp-bundle"
          type="file"
          accept=".mcpb,.dxt,.zip"
          multiple
          onChange={(e) => setFiles([...(e.target.files ?? [])])}
        />
      </Field>

      <FieldGrid>
        <Field label="카테고리" htmlFor="mcp-bundle-category" hint="선택하지 않으면 기타로 분류됩니다.">
          <select
            id="mcp-bundle-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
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

      {files.length > 0 && (
        <Section title={`선택된 파일 ${files.length}개 · 합계 ${formatSize(totalSize)}`}>
          <Rows>
            {files.map((file, index) => (
              // 같은 이름의 파일을 고를 수 있으므로 순번을 키에 쓴다
              <Row key={`${file.name}-${index}`} label={formatSize(file.size)} value={file.name} />
            ))}
          </Rows>
        </Section>
      )}

      <Hint>
        이미 같은 이름의 MCP가 있으면 파일이 교체됩니다. 일부 파일이 실패해도 나머지는 등록됩니다.
      </Hint>
    </Modal>
  )
}

function UploadResult({ result, onClose }) {
  return (
    <Modal
      title="업로드 결과"
      onClose={onClose}
      footer={<Button onClick={onClose}>확인</Button>}
    >
      <BadgeRow>
        <Badge variant="success">성공 {result.successCount}건</Badge>
        {result.failCount > 0 && <Badge>실패 {result.failCount}건</Badge>}
      </BadgeRow>

      {result.uploaded?.length > 0 && (
        <Section title="등록됨">
          <BadgeRow>
            {result.uploaded.map((entry) => (
              <Chip key={entry.id}>{entry.name}</Chip>
            ))}
          </BadgeRow>
        </Section>
      )}

      {result.failed?.length > 0 && (
        <Section title="실패">
          <Rows>
            {result.failed.map((failure) => (
              <Row key={failure.fileName} label={failure.fileName} value={failure.reason} />
            ))}
          </Rows>
        </Section>
      )}
    </Modal>
  )
}
