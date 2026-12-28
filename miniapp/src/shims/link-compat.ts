// miniapp 내부 파일은 실제 파일 경로로 직접 import 한다 (tsconfig paths·Vite alias가 next/link를 shim으로 바꾸므로
// miniapp 자체 코드는 이 재수출을 쓴다).
export { default } from "./link";
