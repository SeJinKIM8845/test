# Git / GitHub 작업 가이드 (팀 공용)

이 문서는 우리 팀의 git 작업 방식을 정리한 가이드입니다.
브랜치 생성 → 작업 → 커밋 → 푸시 → PR → 병합 → 정리까지의 흐름과, 이를 도와주는 Claude Code 스킬 사용법을 담았습니다.

> 우리 팀은 **GitHub Flow**를 따릅니다: `main`은 항상 배포 가능한 상태로 유지하고, 모든 작업은 `main`에서 분기한 짧은 수명의 작업 브랜치에서 진행한 뒤 PR로 다시 합칩니다.

---

## 0. 처음 한 번만: 환경 준비

### Git 설치 확인
```powershell
git --version
```
없으면 https://git-scm.com 에서 설치합니다.

### 내 신원(이름·이메일) 설정 — 회사 이메일 사용

커밋에는 작성자 이름/이메일이 기록됩니다. **각자 자기 PC에서** 한 번 설정합니다.
이름·이메일은 git 설정에 들어가며, 공유 스킬 파일에는 넣지 않습니다(사람마다 다르기 때문).

설정 범위는 두 가지입니다.

| 범위 | 명령 | 적용 대상 | 언제 |
|------|------|-----------|------|
| 전역(global) | `git config --global` | 이 PC의 **모든** 리포 | PC가 회사 전용일 때 |
| 로컬(local) | `git config --local` | **이 리포에서만** | 한 PC에서 회사+개인 작업을 섞을 때 |

**회사 전용 PC — 전역 설정:**
```powershell
git config --global user.name "본인 이름"
git config --global user.email "본인@회사도메인.com"
```

**개인 작업과 섞는 경우 — 이 리포에서만 회사 신원 사용:**
```powershell
# 반드시 이 프로젝트 폴더 안에서 실행
git config --local user.name "본인 이름"
git config --local user.email "본인@회사도메인.com"
```

설정 확인:
```powershell
git config user.name      # 현재 적용되는 이름
git config user.email     # 현재 적용되는 이메일
```

> ⚠️ 주의
> - GitHub에 등록된 이메일과 git 이메일이 **다르면** 커밋이 GitHub 프로필에 연결되지 않습니다. 회사 GitHub 계정에 등록된 이메일(또는 GitHub가 제공하는 `noreply` 이메일)과 맞추세요.
> - 신원을 바꿔도 **이미 만든 과거 커밋의 작성자는 바뀌지 않습니다.** 변경 이후의 새 커밋부터 적용됩니다.

---

## 1. 브랜치 전략 (GitHub Flow)

```
main  ──●─────●─────────●────●──   (항상 배포 가능, 보호 브랜치)
         \           /
          ●──●──●──●        feature/login-page  (작업 브랜치, PR로 병합 후 삭제)
```

규칙:
- `main`에는 **직접 커밋·푸시하지 않습니다.** 항상 작업 브랜치 → PR → 병합.
- 작업 브랜치는 **짧게** 유지합니다(하나의 기능/수정 단위). 오래 끌수록 충돌이 커집니다.
- 작업을 시작할 때마다 최신 `main`에서 새로 분기합니다.
- 병합이 끝난 브랜치는 정리(삭제)합니다.

### 브랜치 네이밍 컨벤션

`<type>/<짧은-설명>` 형식. 설명은 영문 소문자 + 하이픈을 권장합니다.

| type | 용도 | 예시 |
|------|------|------|
| `feature/` | 새 기능 | `feature/login-page` |
| `fix/` | 버그 수정 | `fix/login-error` |
| `refactor/` | 리팩터링 | `refactor/auth-module` |
| `docs/` | 문서 | `docs/api-readme` |
| `chore/` | 설정·잡무 | `chore/update-deps` |

> 한국어로 설명을 떠올렸다면 의미를 살린 영문 슬러그로 바꿔 쓰면 됩니다. (`/branch` 스킬이 제안해 줍니다.)

---

## 2. 전체 작업 흐름

한눈에:
```
[1] main 최신화  →  [2] 작업 브랜치 생성  →  [3] 작업  →  [4] 커밋
   →  [5] 푸시  →  [6] PR 생성  →  [7] 리뷰·병합  →  [8] 브랜치 정리
```

각 단계는 **순수 git 명령**과 **Claude Code 스킬** 두 가지 방법을 모두 적었습니다. 스킬은 채팅창에 `/스킬이름`을 치거나, 평소 말("커밋해줘")로 요청하면 됩니다.

### [1] main 최신화
작업 시작 전 원격의 최신 `main`을 받아옵니다.
```powershell
git switch main
git pull
```

### [2] 작업 브랜치 생성
```powershell
git switch -c feature/login-page          # main에서 새 브랜치 생성 + 전환
```
> 스킬: `/branch new 로그인기능` → 이름 제안 후 생성·전환

### [3] 작업
코드를 수정합니다. 중간에 변경 상태를 확인하려면:
```powershell
git status
git diff
```

### [4] 커밋
의미 있는 단위로 자주 커밋합니다. 커밋 메시지는 **자유 형식 한국어**입니다.
```powershell
git add <변경한 파일>            # 또는 git add -p 로 부분 선택
git commit
```
커밋 메시지 형식:
```
제목 줄 (50자 내외, 무엇을 했는지, 마침표 없이)

본문(선택): 왜·무엇을 바꿨는지 한국어로 설명.
- 변경이 여러 개면 불릿으로
```
예시:
```
로그인 실패 시 에러 메시지 표시 추가

- 비밀번호 불일치 시 안내 문구 노출
- 인증 API 응답 코드별 분기 처리
```
> 스킬: `/commit` → 변경 분석 후 메시지 초안 제시 → 확인하면 커밋
> 의도를 주려면: `/commit 로그인 검증 로직 추가`

### [5] 푸시
작업 브랜치를 원격(origin)에 올립니다. 새 브랜치는 첫 푸시에 `-u`로 추적 설정.
```powershell
git push -u origin feature/login-page     # 첫 푸시
git push                                   # 이후
```
> 스킬: `/push` → upstream 자동 처리, 푸시 후 GitHub PR 링크 안내

### [6] PR(Pull Request) 생성
우리는 `gh` CLI 없이 **웹 URL 방식**으로 PR을 엽니다.
- 푸시 출력에 나오는 링크를 열거나,
- 비교 URL을 직접 사용: `https://github.com/<owner>/<repo>/compare/main...feature/login-page?expand=1`

브라우저에서 제목·본문을 확인하고 **Create pull request**를 누릅니다.

PR 본문은 팀 템플릿(`.github/pull_request_template.md`) 양식을 따릅니다:
```
### 작업배경
(이 작업이 왜 필요한지 / 어떤 문제를 해결하는지)

### 작업 상세 내용
1. (변경한 클래스/메서드 단위로)
2.

### 테스트 및 검증 방법
1. (어떻게 확인했는지)
2.

### 관련 이슈 / 링크
-
```
GitHub에 이 템플릿 파일이 있으면 PR 작성 화면에 **자동으로** 위 양식이 채워집니다.
> 스킬: `/pr` → 푸시 + 위 양식으로 본문을 미리 채운 PR 작성 URL 생성

#### 💡 커밋 메시지 vs PR 설명 — 헷갈리지 마세요
- **커밋 메시지**(`/commit`): 커밋 1개 단위의 변경. **짧게** (제목 + 간단한 본문).
- **PR 설명**(`/pr`): 작업 전체(여러 커밋)를 리뷰어에게 설명. **작업배경 / 작업 상세 내용 / 테스트 및 검증 방법** 양식은 여기에 들어갑니다.

| | 커밋 메시지 | PR 설명 |
|---|---|---|
| 단위 | 커밋 1개 | 작업 전체 |
| 위치 | git log | GitHub PR 본문 |
| 양식 | 제목+본문(간결) | 작업배경/상세/테스트 템플릿 |

### [7] 리뷰 · 병합
- 팀원이 PR을 리뷰합니다.
- 리뷰 의견을 반영하려면 같은 브랜치에서 추가 커밋 후 다시 `git push` 하면 PR에 자동 반영됩니다.
- 승인되면 GitHub에서 **Merge**(또는 Squash and merge)로 `main`에 병합합니다.

### [8] 병합 후 브랜치 정리
병합이 끝나면 작업 브랜치는 삭제합니다.
```powershell
git switch main
git pull                                   # 병합된 내용 받기
git branch -d feature/login-page           # 로컬 브랜치 안전 삭제
git push origin --delete feature/login-page  # 원격 브랜치 삭제(또는 GitHub에서 버튼)
git fetch --prune                          # 사라진 원격 추적 정리
```
> 스킬: `/branch cleanup` → 이미 병합된 로컬 브랜치만 골라 확인 후 삭제

---

## 3. 자주 쓰는 상황별 명령

### 다른 브랜치로 전환
```powershell
git switch <브랜치이름>
```
> 커밋 안 된 변경이 있으면 먼저 커밋하거나 임시 보관(stash)하세요. → `/branch switch ...`

### 작업 임시 보관 / 복원 (stash)
```powershell
git stash            # 현재 변경을 잠시 치워둠
git stash pop        # 다시 꺼냄
```

### 브랜치 목록 확인
```powershell
git branch -vv       # 로컬 + 추적 정보
git branch -a        # 원격 포함 전체
```
> 스킬: `/branch list`

### main의 최신 변경을 내 작업 브랜치에 반영
작업이 길어져 `main`이 앞서갔을 때:
```powershell
git switch feature/login-page
git fetch origin
git merge origin/main          # 또는 git rebase origin/main
```

---

## 4. 안전 규칙 (중요)

- ❌ **`main`에 직접 커밋·푸시 금지** — 항상 작업 브랜치 + PR.
- ❌ **강제 푸시 금지** (`git push --force`). 꼭 필요하면 `--force-with-lease`를 쓰고 팀과 합의 후에만.
- ❌ **강제 삭제 주의** (`git branch -D`) — 병합 안 된 작업이 사라질 수 있음. 평소엔 `-d`(안전 삭제) 사용.
- ❌ **훅 우회 금지** (`--no-verify`) — lint/테스트 훅을 건너뛰지 않음.
- ✅ **커밋하면 안 되는 파일 주의** — `.env`, 비밀키, 자격증명, 대용량 빌드 산출물. 필요하면 `.gitignore`에 추가.
- ✅ 푸시가 거부(rejected, non-fast-forward)되면 강제로 밀지 말고 `git pull --rebase`로 원격 변경을 먼저 반영.

이 규칙들은 `/commit` · `/push` · `/branch` 스킬에도 내장되어 있어, 위반 가능성이 있으면 경고하고 확인을 받습니다.

---

## 5. Claude Code 스킬 요약

| 스킬 | 하는 일 | 예 |
|------|---------|----|
| `/sync` | 원격 최신 코드 받아오기 · main 반영 | `/sync` |
| `/branch` | 브랜치 생성·전환·목록·정리 | `/branch new 결제기능` |
| `/commit` | 변경 분석 → 한국어 커밋 메시지(제목+본문) 작성 → 커밋 | `/commit 결제 검증 추가` |
| `/push` | 현재 브랜치를 origin에 안전하게 푸시 | `/push` |
| `/pr` | 푸시 후 PR 작성 URL 생성(제목·본문 미리 채움) | `/pr` |
| `/undo` | 커밋·스테이징·변경 되돌리기/복구(파괴적 작업은 경고) | `/undo 마지막 커밋 취소` |

스킬 파일 위치: `.claude/skills/` (리포에 포함되어 팀원이 pull하면 자동 공유)
자세한 동작은 각 `SKILL.md`와 `.claude/skills/README.md`를, 실전 흐름은 [시나리오.md](./시나리오.md)를 참고하세요.

---

## 6. 빠른 치트시트

```powershell
# 새 작업 시작
git switch main && git pull
git switch -c feature/내작업

# 작업하다가
git status
git add <파일>
git commit                       # 한국어 메시지

# 공유
git push -u origin feature/내작업
# → 출력된 링크로 PR 생성

# 병합 후 정리
git switch main && git pull
git branch -d feature/내작업
git fetch --prune
```

스킬 버전:
```
/sync  →  /branch new 내작업  →  작업  →  /commit  →  /push  →  /pr  →  (병합)  →  /branch cleanup
되돌리기: /undo  (예: /undo 마지막 커밋 취소, /undo 스테이징 취소, /undo 이 커밋 revert)
```
