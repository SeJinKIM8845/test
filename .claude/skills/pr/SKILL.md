---
name: pr
description: gh CLI 없이 순수 git만으로 Pull Request를 생성합니다 — 현재 브랜치를 푸시한 뒤 GitHub PR 작성 URL(제목·본문 미리 채움)을 만들어 보여줍니다. 사용자가 "PR 만들어줘", "pull request", "풀리퀘" 등을 요청할 때 사용.
user-invocable: true
allowed-tools:
  - Bash(git status:*)
  - Bash(git branch:*)
  - Bash(git remote:*)
  - Bash(git log:*)
  - Bash(git rev-parse:*)
  - Bash(git symbolic-ref:*)
  - Bash(git push:*)
---

# /pr — Pull Request 생성 (순수 git, gh 불필요)

`gh` CLI나 토큰 없이, GitHub의 **PR 작성 웹 URL**을 만들어 사용자가 브라우저에서 바로 PR을 열 수 있게 합니다.

선택적 인자: `$ARGUMENTS` — PR 제목 힌트로 사용합니다.

---

## 절차

### 1. 사전 확인

```
git branch --show-current            # 현재(head) 브랜치
git status --short                   # 커밋 안 된 변경 확인
git remote get-url origin            # 원격 URL
git log <base>..HEAD --oneline       # PR에 포함될 커밋들
```

- 현재 브랜치가 보호 브랜치(`main`/`master`)면 PR의 head로 부적절합니다. 작업 브랜치를 만들도록(`/branch`) 안내합니다.
- 커밋 안 된 변경이 있으면 `/commit` 먼저 권합니다.

### 2. base 브랜치 결정

원격 기본 브랜치를 base로 씁니다.

```
git symbolic-ref refs/remotes/origin/HEAD --short    # 예: origin/main
```
실패하면 `main` → 없으면 `master`를 가정하되, 사용자에게 확인합니다.

### 3. 브랜치 푸시

head 브랜치가 원격에 없거나 새 커밋이 있으면 먼저 푸시합니다(upstream 없으면 `-u`).
```
git push -u origin <head>
```
(이미 `/push`로 올렸다면 생략 가능. 충돌·강제푸시 규칙은 `/push`와 동일.)

### 4. owner/repo 추출

`git remote get-url origin` 결과를 정규화합니다.
- `https://github.com/<owner>/<repo>.git` → `<owner>/<repo>`
- `git@github.com:<owner>/<repo>.git` → `<owner>/<repo>`
- 끝의 `.git` 제거.

GitHub 원격이 아니면(예: GitLab/Bitbucket) 그 사실을 알리고, 가능한 범위에서 비교 URL만 안내합니다.

### 5. PR 작성 URL 생성

비교 URL 형식:
```
https://github.com/<owner>/<repo>/compare/<base>...<head>?expand=1
```
제목·본문을 미리 채우려면 쿼리 파라미터를 **URL 인코딩**해 덧붙입니다:
```
&title=<인코딩된 제목>&body=<인코딩된 본문>
```

- **제목**: `$ARGUMENTS`가 있으면 그것을, 없으면 커밋들을 요약해 한국어로 작성.
- **본문**: 팀 PR 템플릿 양식을 따릅니다.
  - 리포에 `.github/pull_request_template.md`가 있으면 **그 구조를 그대로 사용**하고, 포함된 커밋·변경 내용을 분석해 각 항목의 초안을 채웁니다.
  - 없으면 아래 기본 양식을 사용합니다(한국어):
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
  - "작업 상세 내용"은 커밋 메시지/diff에서 추론해 초안을 채우되, 사용자가 보강·수정할 수 있게 안내합니다.
- 공백은 `%20`, 줄바꿈은 `%0A`, `#`은 `%23` 등으로 인코딩합니다. (`###`는 `%23%23%23`)

### 6. 결과 출력

생성한 클릭 가능한 URL을 보여주고, "브라우저에서 열어 내용 확인 후 'Create pull request'를 누르세요"라고 안내합니다. 포함된 커밋 개수와 base←head 방향도 함께 보고합니다.

---

## 안전 규칙

- 외부(브라우저)로 보낼 URL에 토큰·비밀값을 넣지 않습니다.
- 강제 푸시 금지(`/push` 규칙 동일).
- base와 head가 같으면(비교할 커밋 없음) PR을 만들 수 없음을 알립니다.
