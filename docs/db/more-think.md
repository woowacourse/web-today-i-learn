# DB 실습 - 더 생각해 보기 (심화)

## 1. 왜 crew 테이블에서 nickname을 기본키로 하지 않은 걸까? attendance 테이블에 attendance_id가 존재하는 이유는 무엇일까?

### 자연키(Natural Key) vs 대리키(Surrogate Key)

| 구분 | 자연키 | 대리키 |
|------|--------|--------|
| 정의 | 업무적 의미가 있는 실제 데이터 (nickname, 주민번호 등) | 업무와 무관한 식별 전용 값 (crew_id, attendance_id 등) |
| 변경 가능성 | 높음 | 없음 |
| 예시 | nickname = '검프' | crew_id = 1 |

### nickname을 기본키로 하지 않는 이유

1. **변경 가능성**: 크루가 닉네임을 바꾸면 crew 테이블뿐 아니라 attendance 등 이를 참조하는 모든 테이블의 데이터를 함께 수정해야 한다. 대리키(crew_id)는 절대 변경되지 않으므로 참조 관계가 안정적이다.
2. **성능**: 문자열(VARCHAR) 비교는 정수(INT) 비교보다 느리다. JOIN이나 인덱스 검색 시 정수 기본키가 훨씬 효율적이다.
3. **크기**: 닉네임이 길수록 외래키로 사용될 때 저장 공간이 커진다. INT는 항상 4바이트로 일정하다.

### attendance_id가 존재하는 이유

같은 크루가 같은 날짜에 실수로 두 번 기록될 수도 있고, 특정 출석 기록 하나만 수정/삭제해야 할 때 `attendance_id`가 없으면 정확히 어떤 행을 지목할 수 없다. `(crew_id, attendance_date)` 조합을 복합키로 쓸 수도 있지만, 단일 정수 키가 관리와 참조 측면에서 더 간편하다.

---

## 2. 데이터베이스 제약 조건 중 RESTRICT, CASCADE는 무엇인가?

외래키가 설정된 상황에서 부모 테이블의 데이터를 수정/삭제할 때 자식 테이블을 어떻게 처리할지 결정하는 **참조 동작(Referential Action)** 이다.

### RESTRICT

부모 테이블의 데이터를 삭제/수정하려 할 때, 자식 테이블에 참조하는 데이터가 있으면 **거부**한다.

```sql
-- crew_id=1(검프)을 삭제하려 하면
DELETE FROM crew WHERE crew_id = 1;
-- ERROR: 검프의 출석 기록이 attendance에 존재하므로 삭제 불가
```

### CASCADE

부모 테이블의 데이터가 삭제/수정되면 자식 테이블의 관련 데이터도 **자동으로 함께** 삭제/수정된다.

```sql
ALTER TABLE attendance
ADD CONSTRAINT fk_crew
FOREIGN KEY (crew_id) REFERENCES crew(crew_id)
ON DELETE CASCADE
ON UPDATE CASCADE;

-- crew_id=1(검프)을 삭제하면
DELETE FROM crew WHERE crew_id = 1;
-- 검프의 모든 출석 기록도 자동 삭제됨
```

### 기타 옵션

| 옵션 | 동작 |
|------|------|
| **RESTRICT** | 참조 데이터가 있으면 거부 |
| **CASCADE** | 부모와 함께 자식도 삭제/수정 |
| **SET NULL** | 자식의 외래키 값을 NULL로 설정 |
| **SET DEFAULT** | 자식의 외래키 값을 기본값으로 설정 |
| **NO ACTION** | RESTRICT와 유사 (검사 시점만 다름) |

### 실무 판단 기준

- **크루 탈퇴 시 출석 기록도 삭제?** → CASCADE (개인정보 삭제 요구 등)
- **크루 탈퇴해도 출석 통계는 유지?** → RESTRICT (먼저 출석 기록을 별도 처리한 후 삭제)
- **탈퇴하되 기록은 익명 처리?** → SET NULL (crew_id를 NULL로)

상황에 따라 적절한 전략을 선택해야 하며, 무조건 CASCADE를 쓰면 의도치 않은 대량 삭제가 발생할 수 있으므로 주의해야 한다.

---

## 3. 서브쿼리 vs JOIN 성능 차이

```sql
-- 쿼리 1: 서브쿼리
SELECT * FROM attendance
WHERE crew_id IN (SELECT crew_id FROM crew WHERE nickname LIKE '네%');

-- 쿼리 2: JOIN
SELECT a.* FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE c.nickname LIKE '네%';
```

### 실행 방식의 차이

| 항목 | 서브쿼리 (IN) | JOIN |
|------|---------------|------|
| 실행 방식 | 내부 쿼리를 먼저 실행 → 결과 목록으로 외부 쿼리 필터링 | 두 테이블을 조건에 맞게 결합하며 동시에 처리 |
| 중복 처리 | IN은 자동으로 중복 제거 | 조인 조건에 따라 중복 행이 발생할 수 있음 |
| 옵티마이저 | 최신 MySQL(5.6+)은 서브쿼리를 JOIN으로 자동 변환하기도 함 | 옵티마이저가 최적 조인 전략을 선택 |

### 각각 유리한 상황

**서브쿼리가 유리한 경우:**
- 서브쿼리 결과가 소량일 때 (예: 닉네임이 '네'로 시작하는 크루가 1~2명)
- 존재 여부만 확인할 때 (`EXISTS` 사용)
- 가독성이 중요할 때 (의도가 명확)

**JOIN이 유리한 경우:**
- 양쪽 테이블의 컬럼을 함께 조회할 때 (서브쿼리는 외부 테이블 컬럼만 SELECT 가능)
- 대용량 데이터에서 옵티마이저가 더 효율적인 실행 계획을 세울 수 있을 때
- 여러 테이블을 연결해야 할 때

### 실무에서는?

대부분의 경우 **최신 DB 옵티마이저가 두 쿼리를 비슷한 실행 계획으로 변환**한다. 따라서 가독성과 유지보수성을 우선으로 선택하되, 성능 차이가 의심되면 `EXPLAIN`으로 실행 계획을 확인하는 것이 좋다.

```sql
EXPLAIN SELECT * FROM attendance
WHERE crew_id IN (SELECT crew_id FROM crew WHERE nickname LIKE '네%');
```

---

## 4. 정규화 vs 비정규화

### 완전히 정규화하면? (장점)

현재 attendance 테이블에서 nickname을 crew 테이블로 분리한 것이 정규화의 예시다. 더 나아가면:

- **데이터 중복 제거**: 닉네임이 한 곳에만 저장되므로 저장 공간 절약
- **수정 일관성**: 닉네임을 바꿀 때 crew 테이블 한 곳만 수정하면 됨 (갱신 이상 방지)
- **삭제 이상 방지**: 출석 기록을 삭제해도 크루 정보가 사라지지 않음
- **삽입 이상 방지**: 아직 출석하지 않은 크루도 crew 테이블에 등록 가능

### 비정규화를 적용한다면? (성능 이점)

```sql
-- 정규화된 상태: 매번 JOIN 필요
SELECT c.nickname, a.attendance_date, a.start_time
FROM attendance a JOIN crew c ON a.crew_id = c.crew_id;

-- 비정규화: nickname을 attendance에 중복 저장하면 JOIN 불필요
SELECT nickname, attendance_date, start_time FROM attendance;
```

- **읽기 성능 향상**: JOIN 없이 단일 테이블 조회로 빠르게 결과를 얻음
- **쿼리 단순화**: 복잡한 JOIN 없이 직관적인 쿼리 가능

### 균형점

| 상황 | 추천 |
|------|------|
| 데이터 변경이 잦은 경우 | 정규화 (일관성 유지) |
| 읽기가 압도적으로 많은 경우 | 비정규화 고려 (조회 성능) |
| 실시간 대시보드, 리포트 | 비정규화된 뷰(View)나 캐시 테이블 활용 |

출석 시스템의 경우, 닉네임 변경은 드물고 출석 조회는 빈번하므로 nickname을 attendance에 중복 저장하는 비정규화도 합리적일 수 있다. 다만 닉네임 변경 시 양쪽 테이블을 모두 업데이트해야 하는 리스크를 감수해야 한다.

---

## 5. 연결 풀링(Connection Pooling)이란?

### DB 연결의 비용

애플리케이션이 DB에 쿼리를 보내려면 먼저 **연결(Connection)** 을 맺어야 한다. 이 과정은:

1. TCP 소켓 열기
2. 인증 (사용자/비밀번호 확인)
3. 세션 초기화

이 과정이 매 요청마다 반복되면, 수백 명이 동시에 등교 버튼을 누를 때 심각한 병목이 된다.

### 연결 풀링이란?

미리 일정 수의 DB 연결을 만들어두고, 요청이 올 때 **기존 연결을 재사용**하는 방식이다.

```
[연결 풀링 없이]
사용자A → 연결 생성 → 쿼리 → 연결 해제
사용자B → 연결 생성 → 쿼리 → 연결 해제  (매번 생성/해제 반복)
사용자C → 연결 생성 → 쿼리 → 연결 해제

[연결 풀링 사용]
                 ┌─ Connection 1 ─┐
사용자A,B,C  →   │  Connection 2  │  → DB
                 └─ Connection 3 ─┘
                   (미리 생성, 재사용)
```

### 왜 필요한가?

| 문제 | 연결 풀링이 해결하는 방식 |
|------|--------------------------|
| 연결 생성 비용 | 미리 만들어둔 연결을 재사용하여 지연 시간 감소 |
| DB 과부하 | 최대 연결 수를 제한하여 DB 서버 보호 |
| 리소스 고갈 | 연결 수를 관리하여 메모리/소켓 낭비 방지 |

### 출석 시스템 예시

수백 명이 오전 10시에 동시에 등교 버튼을 누를 때:
- **풀링 없이**: 500개의 연결을 동시에 생성 시도 → DB가 `max_connections` 초과로 거부 → 일부 크루는 출석 실패
- **풀링 사용**: 풀에 20개 연결 유지 → 요청이 대기열에서 순차적으로 연결을 할당받아 처리 → 안정적으로 전체 처리

---

## 6. 트랜잭션으로 묶기

### 실습의 INSERT, UPDATE, DELETE를 하나의 트랜잭션으로

```sql
START TRANSACTION;

-- 문제 7: 어셔의 출석 기록 추가
INSERT INTO attendance (crew_id, attendance_date, start_time, end_time)
VALUES (
  (SELECT crew_id FROM crew WHERE nickname = '어셔'),
  '2025-03-06', '09:31', '18:01'
);

-- 문제 8: 주니의 등교 시간 수정
UPDATE attendance
SET start_time = '10:00'
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '주니')
  AND attendance_date = '2025-03-12';

-- 문제 9: 아론의 허위 출석 삭제
DELETE FROM attendance
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '아론')
  AND attendance_date = '2025-03-12';

-- 모두 성공하면 확정
COMMIT;
```

### DELETE 도중 오류가 발생하면?

트랜잭션은 **All or Nothing** 원칙(원자성)을 따른다. DELETE에서 오류가 발생하면 앞서 수행한 INSERT와 UPDATE도 모두 **ROLLBACK** 되어 트랜잭션 시작 전 상태로 되돌아간다.

```sql
START TRANSACTION;

INSERT INTO attendance (...) VALUES (...);  -- 성공
UPDATE attendance SET ...;                   -- 성공
DELETE FROM attendance WHERE ...;            -- 오류 발생!

-- 오류 감지 시 롤백
ROLLBACK;
-- → INSERT와 UPDATE도 취소됨. DB는 트랜잭션 시작 전 상태.
```

### 왜 이렇게 해야 하는가?

만약 INSERT만 적용되고 DELETE가 실패한 채로 남으면:
- 어셔의 출석은 추가되었지만, 아론의 허위 출석은 그대로 남는 **불완전한 상태**가 된다.
- 이런 데이터 불일치는 나중에 발견하기 어렵고, 수동 복구가 필요해진다.

트랜잭션으로 묶으면 세 작업이 **하나의 논리적 단위**로 처리되어, 전부 성공하거나 전부 취소되므로 데이터 일관성이 보장된다.
