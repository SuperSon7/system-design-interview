# 설계 방향

이 문서는 `docs/mvp.md`의 개인용 실무 시스템 설계 도구 MVP를 구현하기 위한 기술 설계 초안이다. 상위 [Issue #2의 사람 결정](https://github.com/SuperSon7/system-design-interview/issues/2#issuecomment-7900600030)(D1~D4 확정, D5 미정)과 [Issue #10의 화면 결정](https://github.com/SuperSon7/system-design-interview/issues/10)을 반영한다. 특정 보드 라이브러리·웹 프레임워크·저장소·AI 제공자·모델은 이 문서에서 확정하지 않으며, M0(#7, #9) 검증 후 사람 승인을 거쳐 `docs/decisions/`에 기록한다.

## 제품 결정과 설계 전제

- **제안–수락 모델**: AI는 보드나 결정 기록을 직접 수정하지 않는다. 기준 보드 버전(`baseVersion`)에 대한 구조화된 변경 제안(보드 연산 diff + 선택적 ADR 초안 묶음)만 생성하며, 사용자가 diff와 사유를 검토해 수락할 때만 서버가 단일 원자 작업으로 적용한다.
- **개인 로컬 도구 (D2)**: 단일 사용자가 로컬에서 실행·저장한다. 인증, 실시간 공동 편집, 인터넷 공개 배포는 제외한다.
- **비강제 7단계 흐름 (D4)**: 요구사항·제약 → 규모 추정 → 상위 구조 → 상세 설계 → 트레이드오프·결정 기록 → 리스크·장애 검토 → 산출물 순서를 기본 흐름으로 두되, 단계 전환이 편집이나 대화를 막지 않는다.
- **구조화 데이터 우선**: AI 기본 입력은 노드·연결·메모·명시적 그룹 등 구조화된 보드 데이터다. 좌표 배치(`layout`)로 연결을 추론하거나 스크린샷·자유 손그림을 기본 입력으로 사용하지 않는다.

## 구성도

```mermaid
flowchart LR
  U["사용자 (데스크톱)"] --> B["보드 편집기"]
  U --> C["대화·제안 검토 패널"]
  U --> E["산출물 내보내기"]

  B --> H["로컬 상태 · Undo/Redo 스택"]
  H --> S["로컬 서버: 검증·원자 적용·내보내기"]
  C --> S
  E --> S

  S -->|"구조화 보드 + 맥락 (API 키는 서버 .env)"| M["AI 제공자 (미정)"]
  M -->|"응답 + 제안 JSON"| V["서버 출력·참조·스키마 검증"]
  V -->|"유효 제안 (pending)"| C
  V -->|"위반 제안 차단 (invalid)"| D["로컬 영속 저장소"]
  S --> D
  V --> D
```

## 최소 데이터 모델

모든 객체는 `docs/mvp.md` 포함 범위 기능에 1개 이상 대응한다.

| 객체 | 주요 필드 | 대응 `docs/mvp.md` 포함 범위 기능 |
|---|---|---|
| `DesignWorkspace` | `id`, `title`, `templateId`(빈 설계/URL 단축 예제), `currentPhase`, `phaseChecklist`, `currentBoardVersion`, `createdAt`, `updatedAt` | 설계 시작·재개, 로컬 저장·복구 |
| `RequirementItem` | `id`, `workspaceId`, `kind`(`functional`/`non_functional`/`constraint`/`assumption`), `status`(`confirmed`/`unverified`/`superseded`), `text`, `evidenceRefs`, `updatedAt` | 요구사항·규모 추정, 산출물 내보내기 |
| `CapacityEstimate` | `id`, `workspaceId`, `metric`, `value`, `unit`, `basis`, `status`(`confirmed`/`unverified`), `evidenceRefs`, `updatedAt` | 요구사항·규모 추정, 산출물 내보내기 |
| `BoardSnapshot` | `workspaceId`, `version`(단조 증가 정수), `nodes`, `edges`, `notes`, `groups`, `layout`, `source`(`init`/`manual`/`proposal_accept`/`undo`/`redo`), `sourceRefId`, `createdAt` | 직접 편집하는 보드, 수락·되돌리기·충돌, 로컬 저장·복구, 산출물 내보내기 |
| `HistoryEntry` | `id`, `workspaceId`, `stack`(`undo`/`redo`), `order`, `kind`(`manual_edit`/`proposal_bundle`), `beforeBoardVersion`, `afterBoardVersion`, `proposalId`, `createdAdrIds`, `forwardPayload`, `inversePayload`, `createdAt` | 직접 편집하는 보드, 수락·되돌리기·충돌, 로컬 저장·복구 |
| `ConversationTurn` | `id`, `workspaceId`, `role`(`user`/`assistant`), `text`, `boardVersion`, `selectedObjectIds`, `requestId`, `proposalId`, `createdAt` | 한국어 텍스트 대화, 호출 실패·관찰 |
| `Proposal` | `id`, `workspaceId`, `turnId`, `baseVersion`, `summary`, `rationale`, `evidenceRefs`, `operations`, `adrDraft`, `status`(`pending`/`accepted`/`rejected`/`conflict`/`superseded`/`invalid`), `appliedVersion`, `resolvedAt` | AI 변경 제안, 수락·되돌리기·충돌, 트레이드오프·결정 기록 |
| `DecisionRecord` | `id`, `workspaceId`, `title`, `status`(`draft`/`confirmed`/`reverted`/`superseded`), `alternatives`, `choice`, `rationale`, `conditions`, `tradeoffs`, `evidenceRefs`, `sourceProposalId`, `createdAt`, `updatedAt` | 트레이드오프·결정 기록, 수락·되돌리기·충돌, 산출물 내보내기 |
| `RiskItem` | `id`, `workspaceId`, `title`, `failureMode`, `mitigation`, `status`(`open`/`mitigated`/`unverified`), `evidenceRefs`, `createdAt`, `updatedAt` | 리스크·장애 검토, 산출물 내보내기 |
| `ModelCall` | `requestId`, `workspaceId`, `turnId`, `purpose`(`chat_and_propose`/`artifact_draft`), `inputBytes`, `tokenUsage`, `latencyMs`, `status`(`pending`/`succeeded`/`failed`/`discarded`), `errorCode`, `createdAt` | 호출 실패·관찰 |
| `ExportBundle` | `id`, `workspaceId`, `baseBoardVersion`, `artifacts`(`design_doc_md`/`adr_md`/`diagram_mmd`), `excludedProposalIds`, `exportedAt` | 산출물 내보내기 |

`BoardSnapshot.layout`(좌표·크기·뷰포트)은 화면 복구용으로만 저장하며 AI 기본 입력에는 포함하지 않는다. 방향 없는 선(`direction: "none"`)과 미연결 선도 표현해 불확실성을 보존한다.

## AI 입출력 형식

### AI 입력 예시 JSON

서버는 보드 의미 데이터, 확정 조건·규모 추정, 최근 결정, 거절·보류 포함 최근 제안 요약, 대화 맥락을 조합해 AI에 전달한다. 보드 라벨·메모·사용자 발언·결정 문구는 모두 **설계 데이터**로 취급하며 시스템 지침으로 실행하지 않는다. 예시의 `"DB"`, `"캐시"`처럼 사용자가 특정하지 않은 구성 요소는 특정 제품명으로 임의 치환하지 않는다.

```json
{
  "workspaceId": "ws-url-shortener-1",
  "requestId": "req-20261229-012",
  "phase": "high_level_design",
  "boardVersion": 7,
  "utterance": "읽기 트래픽이 많아서 API 서버 앞에 캐시를 두는 방안을 검토하고 싶습니다.",
  "selectedObjectIds": ["n1", "n2"],
  "board": {
    "nodes": [
      { "id": "n1", "label": "API 서버", "kind": "service" },
      { "id": "n2", "label": "DB", "kind": "datastore" }
    ],
    "edges": [
      { "id": "e1", "from": "n1", "to": "n2", "direction": "forward", "label": "단축 URL 조회" }
    ],
    "notes": [
      { "id": "note1", "targetId": "n2", "text": "읽기 지연 목표 50ms 이하" }
    ],
    "groups": []
  },
  "confirmedRequirements": [
    { "id": "req-1", "kind": "non_functional", "status": "confirmed", "text": "p99 읽기 지연 50ms 이하" },
    { "id": "req-2", "kind": "constraint", "status": "confirmed", "text": "원본 URL은 생성 후 변경 허용" }
  ],
  "capacityEstimates": [
    { "id": "cap-1", "metric": "평균 읽기 RPS", "value": 1000, "unit": "req/s", "status": "confirmed" }
  ],
  "recentDecisions": [
    { "id": "adr-1", "title": "단축 키 생성 방식", "status": "confirmed", "choice": "사전 생성 키 풀" }
  ],
  "recentProposals": [
    { "id": "prop-3", "baseVersion": 6, "status": "rejected", "summary": "DB 읽기 복제본 2대 추가", "rejectReason": "운영 복잡도 대비 우선순위 낮음" }
  ],
  "recentTurns": [
    { "id": "turn-11", "role": "user", "boardVersion": 7, "text": "현재는 API 서버가 DB를 직접 조회합니다." }
  ]
}
```

### AI 출력(제안 diff + ADR 초안 묶음) 예시 JSON

제안 diff는 연산 단위 배열(`operations`)로 표현한다. 각 연산은 고유 `opId`, `baseVersion`, `action`(`add`/`update`/`delete`), `targetType`(`node`/`edge`/`note`/`group`), `targetId`를 반드시 가진다. Issue #10 합의에 따라 보드 변경과 연결된 `adrDraft`를 같은 제안 객체에 묶어 전달한다(`adrDraft`는 보드 단순 정리처럼 결정 기록이 필요 없는 제안에서는 `null`일 수 있다).

```json
{
  "requestId": "req-20261229-012",
  "turnId": "turn-12",
  "reply": {
    "message": "API 서버와 DB 사이에 읽기용 캐시를 추가하는 안을 제안합니다. 원본 URL 변경 허용 조건(req-2)이 확정되어 있어 캐시 무효화 정책은 아직 미확인입니다.",
    "questions": [
      "원본 URL이 변경될 때 TTL 만료만 허용할지, 변경 시 즉시 무효화가 필요한가요?"
    ],
    "unverifiedItems": [
      "캐시 무효화 정책 (TTL vs 쓰기 시 무효화)"
    ],
    "evidenceRefs": [
      { "type": "turn", "id": "turn-11" },
      { "type": "board_version", "version": 7 },
      { "type": "requirement", "id": "req-2" }
    ]
  },
  "proposal": {
    "id": "prop-4",
    "baseVersion": 7,
    "summary": "API 서버 조회 경로에 캐시 추가 및 DB 조회를 캐시 미스 경로로 변경",
    "rationale": "p99 읽기 지연 50ms 목표(req-1)를 맞추기 위해 반복 조회를 캐시로 흡수한다.",
    "evidenceRefs": [
      { "type": "board_version", "version": 7 },
      { "type": "requirement", "id": "req-1" },
      { "type": "requirement", "id": "req-2" }
    ],
    "operations": [
      {
        "opId": "op-1",
        "baseVersion": 7,
        "action": "add",
        "targetType": "node",
        "targetId": "n3",
        "after": { "id": "n3", "label": "캐시", "kind": "cache" }
      },
      {
        "opId": "op-2",
        "baseVersion": 7,
        "action": "add",
        "targetType": "edge",
        "targetId": "e2",
        "after": { "id": "e2", "from": "n1", "to": "n3", "direction": "forward", "label": "캐시 우선 조회" }
      },
      {
        "opId": "op-3",
        "baseVersion": 7,
        "action": "update",
        "targetType": "edge",
        "targetId": "e1",
        "before": { "label": "단축 URL 조회" },
        "after": { "label": "캐시 미스 시 조회" }
      },
      {
        "opId": "op-4",
        "baseVersion": 7,
        "action": "delete",
        "targetType": "note",
        "targetId": "note1",
        "before": { "id": "note1", "targetId": "n2", "text": "읽기 지연 목표 50ms 이하" }
      }
    ],
    "adrDraft": {
      "id": "adr-3",
      "title": "단축 URL 읽기 경로에 캐시 계층 도입",
      "status": "draft",
      "alternatives": ["DB 직접 조회 유지", "읽기 전용 캐시 계층 추가"],
      "choice": "읽기 전용 캐시 계층 추가",
      "rationale": "평균 읽기 1,000 req/s(cap-1)와 p99 50ms 목표(req-1) 대응",
      "conditions": "원본 URL 변경(req-2) 시 무효화 정책 확정 필요(미확인)",
      "tradeoffs": "읽기 지연 감소 대신 캐시 정합성·무효화 관리 비용 증가",
      "evidenceRefs": [
        { "type": "turn", "id": "turn-12" },
        { "type": "board_version", "version": 7 },
        { "type": "requirement", "id": "req-1" }
      ]
    }
  }
}
```

## 제안–수락, 되돌리기(Undo/Redo), 버전 충돌 규칙

### 1. 단일 원자 수락 (보드 + ADR 초안 묶음)

- **부분 수락 없음**: MVP에서는 제안의 일부 연산만 골라 수락하거나 보드와 `adrDraft`를 분리 수락하지 않는다.
- **원자 적용**: 사용자가 제안을 수락하면 서버는 단일 트랜잭션 안에서 (1) `operations` 전체를 적용한 새 불변 `BoardSnapshot` 생성(`currentBoardVersion` + 1), (2) `adrDraft`가 있으면 미리 예약된 고정 `id`(예: `adr-3`)로 `DecisionRecord(status: "draft", sourceProposalId: proposal.id)` 생성, (3) `Proposal.status = "accepted"`, `appliedVersion = 새 버전` 갱신, (4) `HistoryEntry(kind: "proposal_bundle", createdAdrIds: ["adr-3"])` 1건을 `undo` 스택 최상단에 추가하는 작업을 한 번에 확정한다.
- 하나라도 검증·저장 실패 시 전체를 롤백하며 보드 버전과 결정 기록은 변하지 않는다.

### 2. 버전 충돌 처리

- **기준**: 제안은 서버가 해당 `requestId`로 저장한 요청 턴의 보드 버전(`turn.boardVersion`)과 일치하는 `baseVersion`을 가진다.
- **충돌 조건**: 보드 버전 7에서 요청해 만든 유효한 제안(`turn.boardVersion === proposal.baseVersion === 7`)이 생성된 뒤(또는 응답 대기 중) 사용자가 보드를 직접 편집해 버전 8이 되면(`currentBoardVersion !== baseVersion`), 서버는 적용을 즉시 차단한다.
- **처리 방식 (단일 규칙)**: 자동 병합이나 부분 강제 적용은 하지 않는다. 해당 제안의 상태를 `conflict`로 저장·표시하고 버전 불일치(`기준 v7 / 현재 v8`)와 충돌 대상 연산을 표시한 뒤, 사용자가 현재 보드(v8) 기준으로 **새 제안 재생성(재검토)** 을 요청하거나 제안을 **거절**하게 한다. 반대로 AI가 전송 시점(`turn.boardVersion`)과 다른 버전(예: v8)을 선언해 반환한 경우는 충돌이 아니라 기준 버전 위반(`invalid`)으로 거부한다.

### 3. 실행 취소(Undo), 다시 실행(Redo), 버전 단조 증가

- **되돌리기 단위**: `undo` 스택 최상단 `HistoryEntry` 1개다. 직접 편집 1회는 직접 편집 항목 1개, 수락한 제안 1건은 보드 변경 전체와 함께 생성된 ADR 초안을 묶은 `proposal_bundle` 항목 1개로 되돌린다.
- **스택 순서 강제 (건너뛰기 금지)**: 실행 취소는 반드시 LIFO 스택 순서대로 수행한다. 수락(v7 → v8) 뒤 직접 편집 A(v8 → v9), 직접 편집 B(v9 → v10)를 했다면, 실행 취소는 B → A → 수락 묶음 전체 순으로만 진행된다. 이후 편집을 건너뛰어 수락 항목만 선택해 되돌리는 기능은 제공하지 않는다.
- **수락 직후 되돌리기 결과**: 수락 직후 실행 취소 1회를 수행하면 보드는 수락 직전 버전(v7)의 노드·연결·메모·그룹·레이아웃과 동일하게 복구되며, 함께 생성된 ADR 초안(`adr-3`)도 `status: "reverted"`로 비활성화된다.
- **버전 단조 증가**: 실행 취소·다시 실행은 과거 버전 번호를 재사용하거나 덮어쓰지 않고, 복원된 상태로 **새 불변 `BoardSnapshot`을 발행하며 `currentBoardVersion`을 항상 1씩 증가**시킨다(`source: "undo"` 또는 `"redo"`). 예를 들어 v7 → 수락(v8) → Undo(v9, 내용은 v7과 동일) → Redo(v10, 내용은 v8과 동일)로 기록되어 대화 턴과 결정의 `boardVersion` 근거 참조가 깨지지 않는다.
- **Redo 시 동일 ID 복원으로 중복 방지**: `undo`로 팝된 `HistoryEntry`는 `redo` 스택으로 이동한다. `proposal_bundle` 항목을 다시 실행(Redo)할 때는 제안을 새로 적용해 새 ID를 발급하지 않고, `HistoryEntry.forwardPayload`와 `createdAdrIds`에 기록된 **원래 노드·연결·메모 ID와 원래 ADR ID(`adr-3`)를 그대로 복원**(ADR은 `reverted` → 이전 상태 `draft`로 복원)한다. 따라서 수락 → Undo → Redo를 반복해도 도형이나 ADR이 중복 생성되지 않는다.
- **Undo/Redo 단일 원자 커밋**: Undo와 Redo 모두 `DesignWorkspace.currentBoardVersion`, 새 `BoardSnapshot`, `undo`·`redo` 두 스택(`HistoryEntry`), 그리고 `proposal_bundle`의 `createdAdrIds`에 해당하는 `DecisionRecord.status` 전환을 **단일 로컬 트랜잭션으로 함께 커밋**한다. 커밋 중 실패하거나 중단되면 전체를 롤백해 직전 저장 상태로 복구한다.
- **새 편집 시 Redo 폐기**: `redo` 스택에 항목이 남아 있을 때 사용자가 새로운 직접 편집을 하거나 새 제안을 수락하면, 기존 `redo` 스택을 즉시 비워 선형 이력을 유지한다(과거 시점 분기 제외).

### 4. 거절한 제안의 기록과 AI 다음 입력 포함

- 거절한 제안은 삭제하지 않고 `Proposal(status: "rejected", resolvedAt)`와 선택적 거절 사유를 로컬 저장소에 기록한다. 보드와 결정 기록은 거절 전후 완전히 불변이다.
- 다음 AI 호출 입력의 `recentProposals`에는 최근 거절된 제안의 요약과 거절 사유를 **포함**해 AI가 같은 변경을 반복 제안하지 않도록 한다.
- 거절·미수락(`pending`/`conflict`/`invalid`) 제안은 확정 설계나 산출물 내보내기(`ExportBundle`)에 절대 포함하지 않는다.

## 호출과 상태 일관성

1. **편집과 AI 호출 분리**: 보드 직접 편집은 로컬 상태와 저장소만 갱신하며 조작마다 AI를 호출하지 않는다.
2. **시점 고정**: 발언 전송 시 불변 `BoardSnapshot`과 `ConversationTurn`을 같은 `boardVersion`·`selectedObjectIds`로 연결해 저장한다.
3. **단일 진행 호출과 지연 응답 처리**: 작업 단위당 AI 호출은 한 번에 하나만 진행한다. 응답 대기 중에도 보드를 직접 편집할 수 있으나, 서버는 응답 수신 시 해당 작업의 `requestId`로 저장된 요청 턴(`ConversationTurn`)을 조회해 응답과 제안을 전송 시점의 `turn.boardVersion`에 고정한다. 그 사이 사용자 편집으로 `currentBoardVersion`이 증가했다면, 유효한 전송 시점 버전(`turn.boardVersion`)으로 온 제안은 응답 턴에 연결해 저장하되 즉시 `conflict` 상태로 표시해 수락을 차단한다.
4. **중복 방지 (`requestId`)**: 모든 AI 호출과 수락 요청은 클라이언트 생성 `requestId`로 멱등 처리해, 네트워크 재시도나 중복 클릭에서 중복 응답 저장과 중복 적용이 생기지 않게 한다.
5. **실패 보존과 관찰**: 호출 실패 시 사용자 발언과 보드를 유지해 재시도할 수 있게 하고, `ModelCall`에 `inputBytes`, `tokenUsage`(미제공 시 `"unavailable"`), `latencyMs`, `status`, `errorCode`를 기록한다.
6. **맥락 한도 명시**: 초기에는 정해진 맥락 한도를 두고 초과 시 사용자에게 알린다. 근거 유실 평가 없이 과거 발언을 조용히 잘라내지 않는다.

## 서버 검증 규칙

AI 출력과 제안은 사용자에게 표시하기 전 서버가 아래 항목을 모두 검증한다. 하나라도 실패하면 제안을 `invalid`로 기록하고 **사용자에게 수락 가능한 제안으로 노출하지 않는다**.

| 검증 영역 | 검증 내용 | 실패 시 처리 |
|---|---|---|
| 스키마·타입 | JSON 구문, 필수 필드, 허용된 `action`·`targetType`, 연산별 `opId`·`baseVersion` 존재 여부 | 제안 거부(`invalid`), 사유 기록 |
| 기준 버전·요청 턴 대조 | 해당 작업의 `requestId`로 서버가 보관한 요청 턴(`ConversationTurn`)을 조회해 `turn.boardVersion === proposal.baseVersion === 모든 operations[].baseVersion`인지 확인. 전송 시점과 다른 버전(예: 대기 중 바뀐 현재 버전)을 선언하면 거부 | 불일치 시 제안 거부(`invalid`). 일치하지만 `currentBoardVersion !== turn.boardVersion`인 지연 응답은 `conflict`로 저장·표시 |
| 임시 보드 순차 적용 및 최종 참조 무결성 | 기준 스냅샷(`turn.boardVersion`)의 임시 복사본에 `operations`를 순서대로 적용해 매 단계의 `targetId` 중복·존재·`targetType` 일치를 확인하고, **모든 연산 적용 후 최종 임시 보드**에서 모든 `edge`(`from`/`to` → `nodes`), 대상 지정 `note`(`targetId` → `nodes`/`edges`/`groups`), `group`(구성원 참조)이 실존하는지 검사 | 매 단계 또는 최종 상태에서 하나라도 깨지면 묶음 전체 거부(`invalid`), 존재하지 않는 참조·삭제 후 끊긴 참조 차단 |
| ADR 초안·근거 참조 | `adrDraft` 필수 필드와 ID 유일성, `evidenceRefs`의 `turnId`/`boardVersion`/`requirementId` 실존 여부 확인 | 제안 거부(`invalid`) |
| 수락 시 재검증 | 수락 요청 시 `currentBoardVersion === proposal.baseVersion === turn.boardVersion` 및 `proposal.status === "pending"` 원자 확인 | 버전 불일치 시 `conflict` 전환 및 적용 차단 |
| 지침 분리 | 보드 라벨·메모·사용자 발언·결정은 시스템 지침 영역과 분리된 데이터 입력으로만 전달 | 프롬프트 인젝션 실행 방지 |

근거 ID가 실존한다는 사실과 제안 내용이 타당하다는 사실은 다르므로, 질문·제안 품질은 `docs/mvp.md`의 고정 5개 평가 사례로 별도 검증한다.

## 저장·복구 및 산출물 내보내기 정책

- **로컬 영속 저장과 Undo/Redo 원자 복구**: `DesignWorkspace`, `BoardSnapshot`, `HistoryEntry`(undo·redo 스택 전체), `ConversationTurn`, `Proposal`, `DecisionRecord`, `RequirementItem`, `CapacityEstimate`, `RiskItem`, `ModelCall`을 로컬 영속 저장소에 저장한다. 수락·직접 편집·Undo·Redo 모두 `DesignWorkspace.currentBoardVersion`, 새 `BoardSnapshot`, `undo`·`redo` 두 스택(`HistoryEntry`), 그리고 묶음에 포함된 `DecisionRecord` 상태 전환(수락 시 생성, Undo 시 `reverted`, Redo 시 이전 상태 복원)을 **같은 단일 트랜잭션으로 커밋**해 **새로고침·재시작 후에도 보드·두 스택·ADR이 동일한 시점으로 복구**된다.
- **히스토리 정리와 근거 보존**: 저장소 용량 제한을 위해 `HistoryEntry` 보관 상한을 둘 수 있으나, 상한 초과로 오래된 히스토리 항목이 정리되더라도 대화 턴·결정·리스크가 `evidenceRefs`로 참조하는 `BoardSnapshot`은 삭제하지 않는다.
- **저장 실패·중단 복구**: 자동 저장·수락·Undo·Redo 중 저장 실패나 비정상 종료가 발생하면 미완료 트랜잭션을 롤백해 재시작 시 `currentBoardVersion`, 스냅샷, 두 스택, ADR 상태가 모두 직전 커밋 상태로 일관되게 복구된다. 실행 중 저장이 실패하면 UI에 미저장·실패 상태를 표시하고, 직접 편집은 메모리 작업을 유지해 재시도하게 하며 수락·Undo·Redo 실패는 직전 커밋 상태를 유지한 채 재시도할 수 있게 한다.
- **비밀·로그 경계**: API 키는 서버 `.env`에만 두고 클라이언트에 노출하거나 커밋하지 않는다. 원본 대화와 설계는 로컬 저장소에 보관하며 운영 로그에는 기본적으로 원문을 복제하지 않는다.
- **산출물 내보내기 (`ExportBundle`)**: Markdown 설계 문서, ADR, Mermaid 다이어그램 3종을 기준 보드 버전(`baseBoardVersion`)과 함께 내보낸다. Mermaid는 해당 `BoardSnapshot`의 노드·연결에서 결정적으로 생성하며, `pending`/`rejected`/`conflict`/`invalid` 상태의 제안과 `reverted` 상태의 ADR은 확정 설계에 포함하지 않는다. 미확인 조건·추정·리스크는 ‘미확인’ 표시를 유지한다.

## 미결정 사항 (M0 검증 대상)

특정 라이브러리·프레임워크·저장소·AI 모델은 이 문서에서 확정하지 않는다. 아래 항목은 후보 비교와 검증을 거쳐 사람 승인 후 `docs/decisions/`에 기록한다.

| 항목 | 현재 상태 | 후보 (미확정) | 결정 경로 |
|---|---|---|---|
| 보드 라이브러리 | 미정 | 구조화 노드·엣지 기반 편집기 후보(예: React Flow 등) | #7 검증 후 사람 승인 |
| 웹 프레임워크 | 미정 | 단일 사용자 로컬 웹 앱용 프레임워크 후보 | #7 검증 후 사람 승인 |
| 로컬 영속 저장소 | 미정 | 로컬 내장 DB(예: SQLite 등) 또는 로컬 파일 저장소 후보 | #7 검증 후 사람 승인 |
| AI 제공자·모델·비용 상한 | 미정 | 구조화 JSON 출력 지원 모델 후보 | #9 품질·지연·사용량 검증 후 사람 승인 |
