---
name: branch
description: 브랜치를 생성·전환·정리합니다(네이밍 컨벤션 적용). 사용자가 "브랜치 만들어줘", "브랜치 바꿔줘", "새 브랜치", "branch", "브랜치 정리" 등을 요청할 때 사용.
user-invocable: true
allowed-tools:
  - Bash(git status:*)
  - Bash(git branch:*)
  - Bash(git checkout:*)
  - Bash(git switch:*)
  - Bash(git fetch:*)
  - Bash(git log:*)
---

# /branch — 브랜치 관리

브랜치 생성·전환·목록·정리를 돕습니다.

인자: `$ARGUMENTS` — 동작과 대상(예: `/branch new 로그인기능`, `/branch switch fix/typo`, `/branch list`, `/branch cleanup`). 비어 있으면 현재 상태를 보여주고 무엇을 할지 묻습니다.

---

## 네이밍 컨벤션

`<type>/<짧은-설명>` 형식을 기본으로 합니다.

| type | 용도 |
|------|------|
| `feature/` | 새 기능 |
| `fix/` | 버그 수정 |
| `refactor/` | 리팩터링 |
| `docs/` | 문서 |
| `chore/` | 설정·잡무 |

설명은 영문 소문자 + 하이픈 권장(예: `feature/login-page`). 한국어 설명을 받으면 의미를 살린 영문 슬러그를 제안합니다. 팀에 다른 규칙이 있으면 그 규칙을 우선합니다.

---

## 동작별 절차

### list — 목록
```
git branch -vv          # 로컬 + 추적 정보
git fetch --prune       # (선택) 원격 정리 후
git branch -a           # 원격 포함
```
현재 브랜치, 로컬/원격 브랜치를 정리해 보여줍니다.

### new — 새 브랜치 생성
1. 어디서 분기할지 base 확인(기본: 최신 `main`/`master`).
   - 깨끗한 base를 위해 `git fetch origin` 후 `git switch -c <name> origin/<base>` 권장.
2. 이름을 컨벤션에 맞춰 확정(사용자 설명 → 슬러그 제안 후 동의받기).
3. 커밋 안 된 변경이 있으면, 그대로 가져갈지 stash할지 확인.
4. 생성·전환:
   ```
   git switch -c <type>/<설명>
   ```

### switch — 전환
1. 커밋 안 된 변경 확인(있으면 커밋/스태시 안내 — 덮어쓰기 방지).
2. `git switch <name>` (원격에만 있으면 `git switch <name>`이 자동 추적 생성).

### cleanup — 병합된 브랜치 정리
1. 현재 브랜치와 보호 브랜치는 **삭제 대상에서 제외**.
2. 이미 병합된 로컬 브랜치만 후보로 보여주고 **사용자 확인**:
   ```
   git branch --merged main
   ```
3. 확인된 것만 `git branch -d <name>`(안전 삭제)로 제거.
4. 원격 추적 정리: `git fetch --prune`.

---

## 안전 규칙

- **강제 삭제(`git branch -D`) 금지** — 병합 안 된 작업을 날릴 수 있음. 사용자가 명시적으로 "병합 안 됐어도 지워줘"라고 한 경우에만.
- 보호 브랜치(`main`/`master`/`develop`)는 삭제·강제 변경하지 않습니다.
- 전환 전 항상 커밋 안 된 변경을 확인해 작업 손실을 막습니다.
- 브랜치 이름은 생성 전 사용자에게 최종 확인받습니다.
