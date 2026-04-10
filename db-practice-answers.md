# DB 실습 문제 정답

## DDL 실습

### 문제 1: 테이블 생성하기 (CREATE TABLE)

`attendance` 테이블에서 중복되는 컬럼은 `crew_id`와 `nickname`입니다.  
같은 크루가 날짜마다 반복해서 저장되기 때문입니다.

```sql
-- 1. 중복 없는 크루 목록 확인
SELECT DISTINCT crew_id, nickname
FROM attendance
ORDER BY crew_id;

-- 2. crew 테이블 생성
CREATE TABLE crew (
  crew_id  INT         NOT NULL,
  nickname VARCHAR(50) NOT NULL,
  PRIMARY KEY (crew_id)
);

-- 3. attendance에서 크루 정보를 추출해서 crew 테이블에 삽입
INSERT INTO crew (crew_id, nickname)
SELECT DISTINCT crew_id, nickname
FROM attendance
ORDER BY crew_id;
```

---

### 문제 2: 테이블 컬럼 삭제하기 (ALTER TABLE)

`crew` 테이블로 분리했으므로 `attendance`의 `nickname` 컬럼이 불필요해집니다.

```sql
ALTER TABLE attendance
DROP COLUMN nickname;
```

---

### 문제 3: 외래 키 설정하기

`attendance.crew_id`가 `crew` 테이블에 존재하지 않는 값을 갖는 것을 DB 레벨에서 방지합니다.

```sql
ALTER TABLE attendance
ADD CONSTRAINT fk_attendance_crew
  FOREIGN KEY (crew_id) REFERENCES crew (crew_id)
  ON DELETE RESTRICT
  ON UPDATE CASCADE;
```

- `RESTRICT`: crew 레코드를 삭제하려 할 때 attendance에 참조 중인 레코드가 있으면 오류 발생
- `CASCADE`: crew의 crew_id가 변경되면 attendance에도 자동 반영

---

### 문제 4: 유니크 키 설정

우아한테크코스에서는 닉네임 중복이 금지되므로 `UNIQUE` 제약 조건을 추가합니다.

```sql
ALTER TABLE crew
ADD CONSTRAINT uq_crew_nickname
  UNIQUE (nickname);
```

---

## DML(CRUD) 실습

### 문제 5: 크루 닉네임 검색하기 (LIKE)

3월 4일에 출석한 크루 중 닉네임이 '디'로 시작하는 크루를 조회합니다.

```sql
SELECT crew_id, nickname
FROM attendance
WHERE attendance_date = '2025-03-04'
  AND nickname LIKE '디%';
```

> 결과: **디노** (crew_id=11, 09:59 등교)

---

### 문제 6: 출석 기록 확인하기 (SELECT + WHERE)

어셔의 3월 6일 출석 기록이 정말 누락됐는지 확인합니다.

```sql
SELECT *
FROM attendance
WHERE nickname = '어셔'
  AND attendance_date = '2025-03-06';
```

> 결과 없음 → 출석 기록 누락 확인 완료

---

### 문제 7: 누락된 출석 기록 추가 (INSERT)

```sql
-- crew 테이블 분리 이후, 어셔가 crew에 없다면 먼저 추가
INSERT INTO crew (crew_id, nickname)
VALUES (13, '어셔');

-- attendance에 출석 기록 삽입
INSERT INTO attendance (crew_id, attendance_date, start_time, end_time)
VALUES (13, '2025-03-06', '09:31', '18:01');
```

---

### 문제 8: 잘못된 출석 기록 수정 (UPDATE)

주니의 3월 12일 등교 시각을 실제 도착 시각인 10:00으로 수정합니다.

```sql
-- 정규화 전 (nickname 컬럼이 있는 경우)
UPDATE attendance
SET start_time = '10:00'
WHERE nickname = '주니'
  AND attendance_date = '2025-03-12';

-- 정규화 후 (nickname 컬럼 삭제 이후)
UPDATE attendance a
JOIN crew c ON a.crew_id = c.crew_id
SET a.start_time = '10:00'
WHERE c.nickname = '주니'
  AND a.attendance_date = '2025-03-12';
```

---

### 문제 9: 허위 출석 기록 삭제 (DELETE)

아론의 3월 12일 허위 출석 기록을 삭제합니다.

```sql
-- 정규화 전 (nickname 컬럼이 있는 경우)
DELETE FROM attendance
WHERE nickname = '아론'
  AND attendance_date = '2025-03-12';

-- 정규화 후 (nickname 컬럼 삭제 이후)
DELETE a FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE c.nickname = '아론'
  AND a.attendance_date = '2025-03-12';
```

---

### 문제 10: 출석 정보 조회하기 (JOIN)

`crew` 테이블과 JOIN하여 닉네임과 출석 기록을 함께 조회합니다.

```sql
SELECT c.nickname,
       a.attendance_date,
       a.start_time,
       a.end_time
FROM attendance AS a
INNER JOIN crew AS c ON a.crew_id = c.crew_id
ORDER BY c.nickname, a.attendance_date;
```

---

### 문제 11: nickname으로 쿼리 처리하기 (서브쿼리)

nickname을 직접 입력해 해당 크루의 출석 기록을 조회합니다.

```sql
SELECT *
FROM attendance
WHERE crew_id = (
  SELECT crew_id
  FROM crew
  WHERE nickname = '검프'
);
```

결과가 복수일 가능성을 고려한 안전한 버전:

```sql
SELECT *
FROM attendance
WHERE crew_id IN (
  SELECT crew_id
  FROM crew
  WHERE nickname = '검프'
);
```

---

### 문제 12: 가장 늦게 하교한 크루 찾기

3월 5일(전날) 가장 늦게 하교한 크루의 닉네임과 하교 시각을 조회합니다.

```sql
SELECT c.nickname, a.end_time
FROM attendance AS a
JOIN crew AS c ON a.crew_id = c.crew_id
WHERE a.attendance_date = '2025-03-05'
ORDER BY a.end_time DESC
LIMIT 1;
```

> 결과: **네오** (end_time = 18:15)

---

## 집계 함수 실습

### 문제 13: 크루별로 '기록된' 날짜 수 조회

```sql
SELECT nickname,
       COUNT(attendance_date) AS total_days
FROM attendance
GROUP BY nickname
ORDER BY total_days DESC;
```

---

### 문제 14: 크루별로 등교 기록이 있는 날짜 수 조회

```sql
SELECT nickname,
       COUNT(start_time) AS attended_days
FROM attendance
WHERE start_time IS NOT NULL
GROUP BY nickname
ORDER BY attended_days DESC;
```

> `COUNT(컬럼명)`은 NULL을 자동으로 제외하므로 WHERE 절 없이도 동일하게 동작합니다.

```sql
SELECT nickname,
       COUNT(start_time) AS attended_days
FROM attendance
GROUP BY nickname
ORDER BY attended_days DESC;
```

---

### 문제 15: 날짜별로 등교한 크루 수 조회

```sql
SELECT attendance_date,
       COUNT(DISTINCT crew_id) AS crew_count
FROM attendance
WHERE start_time IS NOT NULL
GROUP BY attendance_date
ORDER BY attendance_date;
```

---

### 문제 16: 크루별 가장 빠른 등교 시각(MIN)과 가장 늦은 등교 시각(MAX)

```sql
SELECT nickname,
       MIN(start_time) AS earliest_arrival,
       MAX(start_time) AS latest_arrival
FROM attendance
GROUP BY nickname
ORDER BY earliest_arrival;
```

---

## 보너스: 트랜잭션으로 묶기

문제 7(INSERT), 8(UPDATE), 9(DELETE)를 하나의 트랜잭션으로 처리합니다.  
DELETE 도중 오류가 발생하면 ROLLBACK으로 INSERT와 UPDATE도 모두 되돌아갑니다.

```sql
BEGIN;

  -- 문제 7: 어셔 출석 기록 추가
  INSERT INTO attendance (crew_id, attendance_date, start_time, end_time)
  VALUES (13, '2025-03-06', '09:31', '18:01');

  -- 문제 8: 주니 등교 시각 수정
  UPDATE attendance a
  JOIN crew c ON a.crew_id = c.crew_id
  SET a.start_time = '10:00'
  WHERE c.nickname = '주니'
    AND a.attendance_date = '2025-03-12';

  -- 문제 9: 아론 허위 출석 삭제
  DELETE a FROM attendance a
  JOIN crew c ON a.crew_id = c.crew_id
  WHERE c.nickname = '아론'
    AND a.attendance_date = '2025-03-12';

COMMIT;
```

---

## 생각해보기

### SQL 실습 관련

**기본키란 무엇이고 왜 필요한가?**

기본키(Primary Key)는 테이블에서 각 행을 유일하게 식별하는 컬럼입니다. 기본키가 없으면 특정 레코드를 정확히 지목할 방법이 없어 UPDATE나 DELETE 시 의도치 않게 여러 행이 영향을 받을 수 있습니다. 또한 외래 키 관계를 맺을 수도 없어 테이블 간 연결이 불가능해집니다.

**AUTO_INCREMENT는 왜 필요한가?**

기본키 값을 매번 개발자가 직접 지정하면 중복 여부를 매번 확인해야 하고, 동시에 여러 INSERT가 발생할 때 충돌이 생길 수 있습니다. AUTO_INCREMENT는 DB가 자동으로 유일한 정수값을 부여하므로 이 문제를 해결합니다.

**NULL 값 처리 시 주의할 점**

NULL은 '값이 없음'을 의미하며 0이나 빈 문자열과 다릅니다.  
- `= NULL`은 동작하지 않으며 반드시 `IS NULL` / `IS NOT NULL`을 사용해야 합니다.  
- `COUNT(컬럼명)`은 NULL을 제외하고 카운트합니다.  
- 프론트엔드에서는 NULL을 그대로 노출하지 말고 '기록 없음', '-' 등 의미 있는 값으로 변환해서 표시해야 합니다.

**crew와 attendance의 관계를 일상 예시로**

한 명의 학생(crew)이 여러 날 수업에 출석(attendance)할 수 있습니다. 이것이 일대다(1:N) 관계입니다. 도서관 예시로는 한 명의 회원이 여러 권의 책을 대출할 수 있는 것과 같습니다.

### DB 개념 연결

**동시에 100명이 등교 버튼을 누른다면?**

각 INSERT는 하나의 트랜잭션입니다. 격리성(Isolation)이 없다면 같은 (crew_id, attendance_date) 조합의 레코드가 중복 삽입될 수 있습니다. DB는 트랜잭션을 순서대로 직렬화하거나 잠금(Lock)을 통해 데이터 정합성을 보장합니다.

**출석 데이터를 DB가 아닌 CSV로 관리하면?**

동시에 두 사람이 같은 파일을 수정하면 데이터가 덮어씌워지고, 특정 날짜의 기록을 찾으려면 전체 파일을 순회해야 합니다. 또한 닉네임 변경 시 파일 전체를 수정해야 하는 일관성 문제가 발생합니다.

**NoSQL(MongoDB)로 출석 데이터를 저장한다면?**

```json
{
  "_id": "attendance_001",
  "crew": { "id": 1, "nickname": "검프" },
  "attendance_date": "2025-03-04",
  "start_time": "09:45",
  "end_time": "18:10"
}
```

구조가 유연해지지만 crew 정보가 각 문서에 중복 저장되어 닉네임 변경 시 모든 도큐먼트를 수정해야 합니다. 출석처럼 구조가 명확하고 관계가 중요한 데이터는 RDBMS가 더 적합합니다.
