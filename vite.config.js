import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 기본값은 localhost만 받는다. true로 열면 모든 네트워크 인터페이스에 바인딩되어
    // 같은 망의 다른 기기(휴대폰, 동료 PC)에서 http://<내부IP>:5173 으로 들어올 수 있다.
    host: true,

    // 개발 중엔 UI가 5173, agent-store가 8081이라 출처가 달라 브라우저가 API 호출을 막는다(CORS).
    // 프록시로 넘기면 UI는 같은 출처(/api/...)로 부르게 되어 서버 코드를 손대지 않아도 된다.
    //
    // 프록시는 Vite(서버) 쪽에서 8081로 다시 요청하는 것이므로, 접속자가 외부 기기여도
    // 여기 localhost는 그대로 두면 된다. 바꾸면 오히려 깨진다.
    proxy: {
      '/api': 'http://localhost:8081',
    },
  },
  build: {
    // agent-store의 정적 리소스 폴더로 빌드한다. 배포 시 agent-store만 띄우면 UI까지 함께 열리고,
    // 같은 출처가 되므로 프록시도 필요 없어진다.
    outDir: '../agent-store/src/main/resources/static',
    // true로 매 빌드 전에 비워야 파일명이 해시로 바뀌는 이전 빌드 산출물이 쌓이지 않는다.
    // public/(파비콘·로고)은 빌드마다 다시 복사되므로 지워져도 문제없다.
    emptyOutDir: true,
  },
})
