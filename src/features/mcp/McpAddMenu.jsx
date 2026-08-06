import { Button, Menu, MenuItem, MenuSeparator } from '../../ui'

/**
 * MCP 등록 진입점. 경로가 둘(원격 URL / STDIO 번들)인데 버튼을 둘로 나누면
 * 누르기 전에 차이를 알 수 없어서, 버튼 하나로 모으고 메뉴 안에서 설명한다.
 * 헤더와 빈 상태가 같은 것을 쓰도록 여기에 둔다.
 *
 * @param {object} props
 * @param {() => void} props.onUrl
 * @param {() => void} props.onBundle
 */
export default function McpAddMenu({ onUrl, onBundle }) {
  return (
    <Menu
      wide
      trigger={(triggerProps) => (
        <Button {...triggerProps}>
          MCP 추가
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
            <path
              d="M2.5 4.5 6 8l3.5-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Button>
      )}
    >
      <MenuItem description="이미 떠 있는 HTTP · SSE 서버를 주소로 연결합니다" onClick={onUrl}>
        URL로 추가
      </MenuItem>
      <MenuSeparator />
      <MenuItem description=".mcpb · .dxt 파일을 올립니다 (STDIO)" onClick={onBundle}>
        번들 업로드
      </MenuItem>
    </Menu>
  )
}
