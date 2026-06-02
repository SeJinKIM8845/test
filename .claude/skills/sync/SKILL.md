---
name: sync
description: 원격에서 최신 코드를 받아오고(main 최신화) 내 작업 브랜치에 main 변경을 반영합니다(pull / merge / rebase). 사용자가 "최신화", "pull", "받아와", "main 받아와", "동기화", "sync", "main 반영" 등을 요청할 때 사용.
user-invocable: true
allowed-tools:
  - Bash(git status:*)
  - Bash(git branch:*)
  - Bash(git fetch:*)
  - Bash(git pull:*)
  - Bash(git merge:*)
  - Bash(git rebase:*)
  - Bash(git switch:*)
  - Bash(git stash:*)
  - Bash(git log:*)
  - Bash(git rev-parse:*)
---

# /sync — 최신 코드 받아오기 / main 반영

원격(origin)에서 최신 변경을 받아오고, 필요하면 내 작업 브랜치에 `main`을 반영합니다.

인자: `$ARGUMENTS` — 의도 힌트(예: `/sync main`, `/sync 내 브랜치에 main 반영`). 비어 있으면 현재 브랜치 기준으로 적절한 동작을 제안합니다.

---

## 0. 시작 전 진단

```
git branch --show-current
git status --short
git remote -v
```
- 원격 `origin`이 없으면 알리고 중단합니다.
- **커밋되지 않은 변경이 있으면** 받아오기 전에 처리해야 합니다(아래 1번).

---

## 1. 커밋 안 된 변경 처리 (작업 손실 방지)

작업 중 변경이 남아 있으면 pull/merge가 충돌하거나 막힐 수 있습니다.
- 의미 있는 단위면 먼저 `/commit`을 권합니다.
- 잠시만 치워두려면 임시 보관:
  ```
  git stash
  ```
  동기화 후 복원:
  ```
  git stash pop
  ```
사용자에게 어느 쪽으로 할지 확인합니다(임의로 stash하지 않음).

---

## 2. 상황별 절차

### A. main 최신화 (가장 흔함)
원격의 최신 `main`을 로컬로 받아옵니다.
```
git switch main
git pull --ff-only        # 깔끔한 fast-forward 받기
```
- `--ff-only`가 거부되면 로컬 main에 별도 커밋이 있다는 뜻 → 그 사실을 알리고(보통 main엔 직접 커밋 금지) 사용자와 처리 방법을 정합니다.

### B. 내 작업 브랜치에 main 변경 반영
작업이 길어져 main이 앞서갔을 때, 최신 main을 내 브랜치로 가져옵니다.
```
git fetch origin
git merge origin/main      # 기본: 머지 커밋으로 안전하게 반영
```
- **rebase를 원하면**(히스토리를 깔끔하게):
  ```
  git rebase origin/main
  ```
  단, 그 브랜치가 **이미 push되어 공유 중**이면 rebase는 히스토리를 바꾸므로 신중히. 단독 브랜치가 아니면 merge를 권합니다.

### C. 현재 브랜치 원격 변경 받기
이미 추적 중인 브랜치의 원격 최신본 받기:
```
git pull
```

---

## 3. 충돌 처리

merge/rebase/pull 중 충돌이 나면:
- 충돌 파일을 `git status`로 보여주고, 어느 부분이 충돌인지 설명합니다.
- 충돌 해결 후:
  - merge/pull: `git add <파일>` → `git commit`
  - rebase: `git add <파일>` → `git rebase --continue`
- 사용자가 원하면 중단: `git merge --abort` / `git rebase --abort`로 원상복구.

---

## 4. 결과 보고

무엇을 어디서 받아왔는지, 새로 들어온 커밋 수, 충돌 여부를 보고합니다.

---

## 안전 규칙

- 받아오기 전 **커밋 안 된 변경을 항상 확인**해 작업 손실을 막습니다(임의로 stash/discard 금지, 사용자 확인 후).
- 공유 중인 브랜치에는 **rebase보다 merge**를 기본 권장(히스토리 안정).
- `main`에는 직접 커밋하지 않는다는 팀 규칙(GitHub Flow)을 전제로 합니다.
- 충돌 시 임의로 한쪽을 버리지 않고 사용자와 확인합니다.
