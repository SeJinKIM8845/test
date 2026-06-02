---
name: push
description: 현재 브랜치를 원격(origin)에 푸시합니다. upstream 미설정 시 자동 설정하고, 보호 브랜치 경고와 비-fast-forward 충돌 안내를 포함합니다. 사용자가 "푸시", "push", "원격에 올려줘" 등을 요청할 때 사용.
user-invocable: true
allowed-tools:
  - Bash(git status:*)
  - Bash(git branch:*)
  - Bash(git remote:*)
  - Bash(git log:*)
  - Bash(git rev-parse:*)
  - Bash(git push:*)
  - Bash(git fetch:*)
---

# /push — 현재 브랜치 푸시

현재 브랜치를 원격 `origin`에 안전하게 푸시합니다.

---

## 절차

### 1. 사전 확인

```
git branch --show-current     # 현재 브랜치
git status --short            # 커밋 안 된 변경이 있는지
git remote -v                 # origin 존재 여부
git log @{upstream}..HEAD --oneline   # 푸시할 커밋(upstream 있을 때)
```

- 원격 `origin`이 없으면 알리고 **중단**합니다(원격 추가 방법 안내).
- 커밋되지 않은 변경이 남아 있으면 먼저 `/commit`을 권합니다(푸시는 커밋된 것만 올라감).
- 푸시할 새 커밋이 없으면 그 사실을 알리고 종료합니다.

### 2. 보호 브랜치 확인

현재 브랜치가 `main` / `master` / `develop`이면 경고하고, 직접 push가 팀 규칙상 허용되는지 사용자에게 확인합니다. 작업 브랜치 + PR 흐름을 기본으로 권장합니다.

### 3. upstream 확인 후 푸시

upstream(추적 브랜치) 설정 여부를 확인합니다.

```
git rev-parse --abbrev-ref --symbolic-full-name @{upstream}
```

- 설정되어 있으면: `git push`
- 설정되어 있지 않으면(새 브랜치): `git push -u origin <현재브랜치>`

### 4. 충돌 처리 (중요)

푸시가 **non-fast-forward**(rejected)로 실패하면, 원격에 내가 없는 커밋이 있다는 뜻입니다.
- **절대 `--force`로 밀어붙이지 않습니다.** 대신 `git pull --rebase` 또는 머지로 원격 변경을 먼저 반영하도록 안내합니다.
- 강제 푸시가 꼭 필요한 상황이면 `--force-with-lease`를 설명하고, 사용자가 명시적으로 동의한 경우에만 사용합니다.

### 5. PR 링크 안내

푸시 출력(stderr)에 GitHub가 반환하는 PR 생성 링크가 있으면 그대로 보여줍니다:
```
Create a pull request for '<branch>' on GitHub by visiting:
  https://github.com/<owner>/<repo>/pull/new/<branch>
```
보호 브랜치가 아니고 PR 흐름이라면 이어서 `/pr`을 제안합니다.

### 6. 결과 보고

어떤 브랜치를, 어디로, 몇 개 커밋을 푸시했는지 보고합니다.

---

## 안전 규칙

- 기본은 단순 `git push` / `git push -u`. **강제 푸시 금지**(명시 요청 + lease 사용 시 예외).
- 훅을 건너뛰지 않습니다(`--no-verify` 금지).
- 푸시 실패 시 출력 그대로 보고하고 원인(권한·충돌·원격 없음)을 진단합니다.
