# DB 실습 - 정답

## DDL 실습

### 문제 1: 테이블 생성하기 (CREATE TABLE)

**1. 중복된 데이터는 어떤 컬럼인가?**

`nickname` 컬럼이 중복된다. `crew_id`와 `nickname`은 항상 1:1로 매핑되는데, 출석 기록마다 `nickname`이 반복 저장되고 있다.

**2. crew 테이블은 어떻게 구성할 수 있을까?**

`crew_id`를 기본키로, `nickname`을 속성으로 가지는 별도 테이블을 만든다.

**3. crew 테이블에 들어갈 크루 정보 추출:**

```sql
SELECT DISTINCT crew_id, nickname FROM attendance;
```

**4. crew 테이블 생성:**

```sql
CREATE TABLE crew (
  crew_id INT NOT NULL AUTO_INCREMENT,
  nickname VARCHAR(50) NOT NULL,
  PRIMARY KEY (crew_id)
);
```

**5. attendance에서 crew 테이블로 데이터 삽입:**

```sql
INSERT INTO crew (crew_id, nickname)
SELECT DISTINCT crew_id, nickname FROM attendance;
```

---

### 문제 2: 테이블 컬럼 삭제하기 (ALTER TABLE)

**1. 불필요해지는 컬럼은?**

`nickname` 컬럼. crew 테이블에서 `crew_id`로 조회할 수 있으므로 attendance에 중복 저장할 필요가 없다.

**2. 컬럼 삭제:**

```sql
ALTER TABLE attendance DROP COLUMN nickname;
```

---

### 문제 3: 외래키 설정하기

crew 테이블에 존재하지 않는 `crew_id`가 attendance에 들어가는 것을 방지하기 위해 외래키를 설정한다.

```sql
ALTER TABLE attendance
ADD CONSTRAINT fk_attendance_crew
FOREIGN KEY (crew_id) REFERENCES crew(crew_id);
```

---

### 문제 4: 유니크 키 설정

닉네임 중복을 방지하기 위해 UNIQUE 제약조건을 추가한다.

```sql
ALTER TABLE crew
ADD CONSTRAINT uq_crew_nickname UNIQUE (nickname);
```

---

## DML(CRUD) 실습

### 문제 5: 크루 닉네임 검색하기 (LIKE)

```sql
SELECT * FROM crew WHERE nickname LIKE '디%';
```

> 결과: 디노 (crew_id=11)

---

### 문제 6: 출석 기록 확인하기 (SELECT + WHERE)

어셔의 3월 6일 출석 기록이 있는지 확인한다. (이 시점에서 attendance에는 nickname 컬럼이 없으므로 JOIN 사용)

```sql
SELECT a.*
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE c.nickname = '어셔'
  AND a.attendance_date = '2025-03-06';
```

> 결과: 빈 결과 (기록이 누락됨)

---

### 문제 7: 누락된 출석 기록 추가 (INSERT)

어셔가 crew 테이블에 없다면 먼저 추가한다:

```sql
INSERT INTO crew (nickname) VALUES ('어셔');
```

그 후 출석 기록을 추가한다:

```sql
INSERT INTO attendance (crew_id, attendance_date, start_time, end_time)
VALUES (
  (SELECT crew_id FROM crew WHERE nickname = '어셔'),
  '2025-03-06',
  '09:31',
  '18:01'
);
```

---

### 문제 8: 잘못된 출석 기록 수정 (UPDATE)

주니의 3월 12일 등교 시간을 10:05 → 10:00으로 수정한다.

주니가 crew 테이블에 없다면 먼저 추가하고 출석 기록도 있어야 한다:

```sql
UPDATE attendance
SET start_time = '10:00'
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '주니')
  AND attendance_date = '2025-03-12';
```

---

### 문제 9: 허위 출석 기록 삭제 (DELETE)

아론의 3월 12일 출석 기록을 삭제한다.

```sql
DELETE FROM attendance
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '아론')
  AND attendance_date = '2025-03-12';
```

---

### 문제 10: 출석 정보 조회하기 (JOIN)

crew 테이블과 JOIN하여 닉네임과 함께 출석 기록을 조회한다.

```sql
SELECT c.nickname, a.attendance_date, a.start_time, a.end_time
FROM attendance a
INNER JOIN crew c ON a.crew_id = c.crew_id;
```

---

### 문제 11: nickname으로 쿼리 처리하기 (서브 쿼리)

닉네임을 기준으로 서브쿼리를 사용하여 출석 기록을 조회한다.

```sql
SELECT *
FROM attendance
WHERE crew_id IN (
  SELECT crew_id FROM crew WHERE nickname = '검프'
);
```

---

### 문제 12: 가장 늦게 하교한 크루 찾기

3월 5일에 가장 늦게 하교한 크루를 찾는다.

```sql
SELECT c.nickname, a.end_time
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.attendance_date = '2025-03-05'
ORDER BY a.end_time DESC
LIMIT 1;
```

> 결과: 네오 - 18:15

---

## 집계 함수 실습

### 문제 13: 크루별로 '기록된' 날짜 수 조회

```sql
SELECT c.nickname, COUNT(a.attendance_date) AS attendance_count
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
GROUP BY a.crew_id, c.nickname;
```

---

### 문제 14: 크루별로 등교 기록이 있는(start_time IS NOT NULL) 날짜 수 조회

```sql
SELECT c.nickname, COUNT(a.attendance_date) AS attendance_count
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.start_time IS NOT NULL
GROUP BY a.crew_id, c.nickname;
```

---

### 문제 15: 날짜별로 등교한 크루 수 조회

```sql
SELECT attendance_date, COUNT(*) AS crew_count
FROM attendance
WHERE start_time IS NOT NULL
GROUP BY attendance_date
ORDER BY attendance_date;
```

---

### 문제 16: 크루별 가장 빠른 등교 시각(MIN)과 가장 늦은 등교 시각(MAX)

```sql
SELECT c.nickname, MIN(a.start_time) AS earliest, MAX(a.start_time) AS latest
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
GROUP BY a.crew_id, c.nickname;
```

---

## 생각해 보기

### SQL 실습 관련

**1. 기본키란 무엇이고 왜 필요한가?**

기본키(Primary Key)는 테이블의 각 행을 고유하게 식별하는 컬럼(또는 컬럼 조합)이다. 기본키가 없으면 특정 행을 정확히 지정하여 수정하거나 삭제할 수 없다. 예를 들어, 동명이인이 있는 상황에서 닉네임만으로는 누구의 출석을 수정해야 하는지 구분할 수 없다. 기본키는 NOT NULL + UNIQUE 제약을 자동으로 가지며, 다른 테이블에서 참조(외래키)할 때의 기준점이 된다.

**2. AUTO_INCREMENT는 왜 필요할까?**

매번 "현재 가장 큰 ID가 뭐지?" 를 확인하고 +1 하는 것은 번거롭고, 동시에 여러 건이 삽입될 때 중복 ID가 발생할 위험이 있다. AUTO_INCREMENT는 DB가 자동으로 고유한 순차 값을 부여하므로 이런 문제를 방지한다. 특히 여러 사용자가 동시에 데이터를 삽입하는 환경에서 안전하게 고유 ID를 생성할 수 있다.

**3. NULL 값을 처리할 때 주의할 점은?**

- NULL은 "값이 없음"을 의미하며, 0이나 빈 문자열('')과 다르다.
- `= NULL`이 아닌 `IS NULL` / `IS NOT NULL`로 비교해야 한다.
- NULL이 포함된 연산의 결과는 NULL이다 (예: `NULL + 1 = NULL`).
- 집계 함수에서 `COUNT(*)`는 NULL 행도 세지만, `COUNT(column)`은 NULL을 제외한다.
- 프론트엔드에서는 NULL을 "-", "기록 없음" 등으로 표시하는 처리가 필요하다.

**4. ER 다이어그램과 일상 비유**

crew(1) ↔ attendance(N) 관계: 한 명의 크루가 여러 날 출석할 수 있다.

일상 비유:
- 학생(1) ↔ 수강과목(N): 한 학생이 여러 과목을 수강
- 고객(1) ↔ 주문(N): 한 고객이 여러 번 주문
- 작가(1) ↔ 책(N): 한 작가가 여러 권의 책을 집필

### 공통강의 - DB 개념 연결

**1. 동시에 100명이 등교 버튼을 누른다면?**

각 INSERT가 개별 트랜잭션으로 실행되며, ACID 속성이 보장된다:
- **원자성(Atomicity)**: 각 출석 기록은 완전히 저장되거나 아예 저장되지 않는다.
- **일관성(Consistency)**: AUTO_INCREMENT에 의해 attendance_id가 중복 없이 부여된다.
- **격리성(Isolation)**: 동시 INSERT 간 서로 간섭하지 않도록 DB가 락(Lock)이나 MVCC로 관리한다.
- **지속성(Durability)**: 커밋된 출석 기록은 서버 장애가 발생해도 유지된다.

만약 트랜잭션 격리가 없다면, 같은 attendance_id가 두 명에게 부여되거나 데이터가 뒤섞일 수 있다.

**2. 파일(CSV)이 아닌 데이터베이스에 저장되는 이유는?**

파일 시스템의 한계:
- **동시 접근 문제**: 100명이 동시에 CSV 파일에 쓰면 데이터가 깨질 수 있다.
- **데이터 중복**: 정규화 없이 매번 닉네임이 반복 저장된다.
- **일관성 보장 불가**: 외래키 같은 제약조건이 없어 잘못된 crew_id가 들어갈 수 있다.
- **조회 성능**: 특정 조건의 데이터를 찾으려면 전체 파일을 읽어야 한다 (인덱스 없음).
- **보안**: 파일 단위 접근 제어만 가능하며, 컬럼/행 수준의 권한 관리가 불가능하다.

**3. NoSQL(MongoDB)로 저장한다면?**

```json
{
  "_id": "ObjectId(...)",
  "crew_id": 1,
  "nickname": "검프",
  "attendance": [
    { "date": "2025-03-04", "start": "09:45", "end": "18:10" },
    { "date": "2025-03-05", "start": "09:50", "end": "18:05" }
  ]
}
```

- **장점**: 한 번의 조회로 크루 정보와 출석 기록을 함께 가져올 수 있다. 스키마가 유연하여 필드 추가가 쉽다.
- **단점**: 출석 데이터처럼 구조가 명확하고 관계가 중요한 경우, JOIN이나 외래키 제약 없이 데이터 일관성을 유지하기 어렵다. 날짜별 전체 출석 현황 같은 집계 쿼리가 RDBMS보다 복잡하다.
- **결론**: 출석 시스템처럼 정형화된 데이터에는 RDBMS가 적합하고, 크루 프로필처럼 자유로운 구조가 필요한 경우에는 NoSQL이 유리할 수 있다.
