# Git/GitHub 스킬 모음 (팀 공용)

Claude Code에서 git/GitHub 작업을 돕는 슬래시 커맨드 스킬입니다.
이 디렉터리는 **프로젝트 리포에 포함**되어 있어, 리포를 clone한 팀원은 별도 설치 없이 바로 사용할 수 있습니다.

## 제공 스킬

| 커맨드 | 설명 |
|--------|------|
| `/sync` | 원격 최신 코드 받아오기 · 내 브랜치에 main 반영(pull/merge/rebase) |
| `/branch` | 브랜치 생성·전환·목록·정리(네이밍 컨벤션 적용) |
| `/commit` | 변경사항을 분석해 한국어 커밋 메시지를 작성하고 커밋(스마트 커밋) |
| `/push` | 현재 브랜치를 origin에 푸시(upstream 자동 설정, 충돌 안전 처리) |
| `/pr` | `gh` 없이 PR 작성 URL을 만들어 브라우저에서 PR 생성 |
| `/undo` | 커밋·스테이징·변경 되돌리기/복구(파괴적 작업은 강한 경고) |

## 사용법

Claude Code 세션에서 슬래시 커맨드로 호출합니다.

```
/commit              # 변경사항 보고 알아서 커밋 메시지 작성
/commit 로그인 버그 수정   # 의도 힌트를 함께 전달
/push
/pr                  # 푸시 후 PR 작성 URL 안내
/branch new 로그인기능
```

전형적인 흐름: `/sync` → `/branch new ...` → 작업 → `/commit` → `/push` → `/pr` → `/branch cleanup`
되돌리기가 필요하면 `/undo` (예: `/undo 마지막 커밋 취소`).

실전 상황별 예시는 [docs/시나리오.md](../../docs/시나리오.md), 전체 규칙은 [docs/git-가이드.md](../../docs/git-가이드.md)를 참고하세요.

## 사전 요구사항

- **Git** (필수)
- **GitHub CLI(`gh`) 불필요** — PR은 웹 URL 방식으로 동작합니다.
- 원격 `origin`이 GitHub 리포로 설정되어 있어야 `/pr`의 URL 생성이 정확합니다.

## 규칙(기본값)

- 커밋 메시지: **자유 형식 한국어** (제목 50자 내외 + 빈 줄 + 본문)
- 보호 브랜치(`main`/`master`/`develop`)에는 직접 커밋·푸시 전 경고
- **강제 푸시·강제 삭제 금지**(명시적 동의 시에만)
- 커밋에 `Co-Authored-By` 트레일러 미포함(필요 시 팀 규칙으로 조정)

팀 규칙이 다르면 각 `SKILL.md`의 해당 항목(네이밍 컨벤션, 메시지 형식 등)을 수정하세요.

## 권한 프롬프트 줄이기(선택)

읽기 전용 git 명령은 각 스킬의 `allowed-tools`에 이미 허용돼 있습니다.
커밋/푸시 등 변경 작업은 안전을 위해 기본적으로 확인을 거칩니다.
프롬프트를 더 줄이려면 `.claude/settings.json`의 `permissions.allow`에 팀 합의된 패턴을 추가하세요.

## 배포/업데이트

이 폴더(`.claude/skills/`)를 리포에 커밋해서 공유합니다.

```
git add .claude/skills
git commit -m "git/GitHub 스킬 추가"
git push
```

팀원은 리포를 pull하면 최신 스킬을 자동으로 받습니다.
> 참고: macOS/Linux 사용자도 동일하게 동작합니다(스킬은 셸 중립적인 git 명령으로 안내).
