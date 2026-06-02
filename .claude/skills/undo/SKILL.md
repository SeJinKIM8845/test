---
name: undo
description: 커밋·스테이징·변경을 되돌리거나 취소합니다(unstage, 변경 취소, 커밋 메시지 수정, 커밋 취소, revert, 특정 커밋으로 복원, reflog 복구). 사용자가 "되돌려", "커밋 취소", "커밋 삭제", "원래대로", "방금 거 취소", "amend", "revert", "reset" 등을 요청할 때 사용. 파괴적 작업은 강한 경고와 명시 동의를 거칩니다.
user-invocable: true
allowed-tools:
  - Bash(git status:*)
  - Bash(git log:*)
  - Bash(git diff:*)
  - Bash(git branch:*)
  - Bash(git rev-parse:*)
  - Bash(git reflog:*)
  - Bash(git restore:*)
  - Bash(git reset:*)
  - Bash(git revert:*)
  - Bash(git commit:*)
---

# /undo — 되돌리기 / 취소 / 복구

커밋·스테이징·작업 변경을 안전하게 되돌립니다. git에서 가장 위험한 영역이므로, **작업 손실 가능성이 있으면 반드시 먼저 경고하고 명시적 동의를 받습니다.**

인자: `$ARGUMENTS` — 무엇을 되돌릴지 힌트(예: `/undo 마지막 커밋 취소`, `/undo 스테이징 취소`, `/undo 메시지 수정`). 모호하면 아래 상황 중 어디에 해당하는지 사용자에게 묻습니다.

---

## 0. 시작 전 필수 진단

```
git status
git log -5 --oneline
git rev-parse --abbrev-ref @{upstream}    # 추적 브랜치 있는지(=푸시되었는지) 확인
git log @{upstream}..HEAD --oneline        # 아직 push 안 된 로컬 커밋
```

**가장 중요한 판단:** 되돌리려는 커밋이 **이미 원격에 push되어 공유**되었는가?
- **푸시 안 됨(로컬 전용)** → `reset`/`amend`로 자유롭게 정리 가능.
- **이미 푸시됨(공유됨)** → 히스토리를 바꾸는 `reset`/`amend`/`rebase`는 **금지**. 대신 `revert`(역커밋)를 사용. (강제로 바꾸면 협업자 히스토리가 깨짐.)

---

## 상황별 절차

### A. 스테이징만 취소 (add 되돌리기) — 안전
변경 자체는 그대로 두고 staged 상태만 해제.
```
git restore --staged <파일>      # 특정 파일
git restore --staged .           # 전체
```

### B. 작업 디렉터리 변경 취소 (수정 내용 버리기) — ⚠️ 파괴적
커밋 안 된 수정을 버립니다. **되돌릴 수 없습니다.**
- 먼저 무엇이 사라지는지 `git diff <파일>`로 보여주고 **명시 동의**를 받습니다.
- 대안으로 임시 보관(`git stash`)을 제안합니다.
```
git restore <파일>               # 특정 파일의 수정 취소
git restore .                    # 전체 (강한 경고 후에만)
```

### C. 마지막 커밋 메시지만 수정 (amend) — 푸시 전에만
```
git commit --amend
```
- 이미 push된 커밋이면 사용하지 않습니다(0번 규칙). push 전이면 안전.

### D. 마지막 커밋 취소 + 변경 내용은 보존 — 비교적 안전
커밋만 풀고 작업 내용은 남깁니다(가장 흔한 "방금 커밋 취소").
```
git reset --soft HEAD~1          # 변경을 staged 상태로 보존
git reset --mixed HEAD~1         # 변경을 unstaged 상태로 보존 (기본값)
```
- 작업 내용은 사라지지 않으므로 비교적 안전하나, push된 커밋이면 0번 규칙 적용.

### E. 마지막 커밋 취소 + 변경도 폐기 — ⚠️⚠️ 매우 파괴적
```
git reset --hard HEAD~1
```
- 커밋과 작업 내용을 **모두 삭제**합니다. 복구가 어렵습니다.
- 무엇이 사라지는지(커밋·파일) 명확히 보여주고, **사용자가 명시적으로 "변경 내용도 버려도 된다"고 확인한 경우에만** 실행합니다.
- 실행 전 안전망으로 현재 위치를 알려줍니다: `git reflog`로 나중에 복구할 수 있음을 안내.

### F. 이미 푸시된 커밋 되돌리기 — revert (공유 히스토리 안전)
원격에 올라간 커밋을 취소하려면 히스토리를 고치지 말고 **역방향 커밋**을 추가합니다.
```
git revert <커밋해시>            # 해당 커밋을 취소하는 새 커밋 생성
git revert HEAD                  # 마지막 커밋 되돌리기
```
- 충돌이 나면 해결 후 `git revert --continue`.
- 이후 `/push`로 공유.

### G. 특정 과거 커밋 상태로 되돌리기
- **공유 브랜치**: 되돌리고 싶은 범위를 `git revert`로 차례로 취소(안전).
- **로컬 전용 브랜치**: `git reset --hard <커밋해시>` (E와 동일한 강한 경고 절차).

### H. 잃어버린 커밋 복구 — reflog
reset 등으로 사라진 것 같은 커밋을 되살립니다.
```
git reflog                       # 최근 HEAD 이동 기록에서 잃은 커밋 해시 찾기
git reset --hard <복구할해시>    # 또는 git switch -c rescue <해시> 로 안전 복구
```

---

## 안전 규칙 (필수)

- **푸시된(공유된) 커밋의 히스토리를 절대 다시 쓰지 않습니다.** push 후에는 `reset`/`amend`/`rebase` 대신 `revert`.
- `reset --hard`, `restore`(변경 폐기) 등 **데이터가 사라지는 작업은 사라질 대상을 먼저 보여주고 명시 동의**를 받습니다. 가능하면 `git stash` 대안을 먼저 권합니다.
- 강제 푸시가 필요해 보이면(로컬에서 히스토리 변경 후) 먼저 멈추고, 그 브랜치를 다른 사람이 쓰는지 확인합니다. 단독 사용 브랜치이고 사용자가 동의한 경우에만 `--force-with-lease`를 안내합니다(`--force` 단독 금지).
- 의도가 모호하면 추측해서 실행하지 말고, 위 상황 중 어디에 해당하는지 사용자에게 확인합니다.
- 작업 전 `git reflog`로 복구 지점이 남는다는 점을 사용자에게 알려 안심시킵니다.
