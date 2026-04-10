# DB 과제

## 문제 1: 테이블 생성하기 (CREATE TABLE)

Q. `attendance` 테이블은 중복된 데이터가 쌓이는 구조이다. 중복된 데이터는 어떤 컬럼인가?

A. `nickname` 컬럼입니다. `crew_id`에 종속적인 데이터임에도 불구하고 출석 기록이 생성될 때마다 반복해서 저장되고 있습니다.

Q. `attendance` 테이블에서 중복을 제거하기 위해 `crew` 테이블을 만들려고 한다. 어떻게 구성해 볼 수 있을까?

A. 크루를 식별할 수 있는 고유 키인 `crew_id`를 Primary Key(기본키)로 두고, 크루의 이름인 `nickname` 컬럼으로 구성합니다.

Q. `crew` 테이블에 들어가야 할 크루들의 정보는 어떻게 추출할까? (`DISTINCT`)

```sql
SELECT DISTINCT crew_id, nickname FROM attendance;
```

Q. 최종적으로 `crew` 테이블 생성:

```sql
CREATE TABLE crew (
    crew_id INT NOT NULL,
    nickname VARCHAR(50) NOT NULL,
    PRIMARY KEY (crew_id)
);
```

Q. `attendance` 테이블에서 크루 정보를 추출해서 `crew` 테이블에 삽입하기:

```sql
INSERT INTO crew (crew_id, nickname)
SELECT DISTINCT crew_id, nickname FROM attendance;
```

## 문제 2: 테이블 컬럼 삭제하기 (ALTER TABLE)

Q. `crew` 테이블을 만들고 중복을 제거했다. `attendance`에서 불필요해지는 컬럼은?

A. `nickname` 컬럼입니다. (이제 `crew_id`를 통해 `crew` 테이블에서 닉네임을 참조할 수 있습니다.)

Q. 컬럼을 삭제하려면 어떻게 해야 하는가?

```sql
ALTER TABLE attendance DROP COLUMN nickname;
```

## 문제 3: 외래키 설정하기

Q. `crew` 테이블에는 없는 `crew_id`가 `attendance` 테이블에 존재하는 잠재적 문제를 막기 위해 외래키를 설정하려면?

```sql
ALTER TABLE attendance 
ADD CONSTRAINT fk_crew_id FOREIGN KEY (crew_id) REFERENCES crew(crew_id);
```

## 문제 4: 유니크 키 설정

Q. 닉네임의 '중복'을 금지하기 위해 `crew` 테이블의 결함을 어떻게 해결할 수 있을까?

```sql
ALTER TABLE crew ADD CONSTRAINT unique_nickname UNIQUE (nickname);
```

## DML(CRUD) 실습

### 문제 5: 크루 닉네임 검색하기 (LIKE)

Q. 닉네임 첫 글자가 '디'인 크루 찾기

```sql
SELECT * FROM crew WHERE nickname LIKE '디%';
```

### 문제 6: 출석 기록 확인하기 (SELECT + WHERE)

Q. 어셔의 3월 6일 기록이 정말 누락됐는지 확인하기
(서브쿼리 또는 JOIN을 활용해 닉네임으로 조회할 수 있습니다.)

```sql
SELECT * FROM attendance 
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '어셔') 
AND attendance_date = '2025-03-06';
```

### 문제 7: 누락된 출석 기록 추가 (INSERT)

Q. 어셔의 누락된 출석 기록 추가하기

```sql
INSERT INTO attendance (crew_id, attendance_date, start_time, end_time) 
VALUES (
    (SELECT crew_id FROM crew WHERE nickname = '어셔'), 
    '2025-03-06', 
    '09:31', 
    '18:01'
);
```

### 문제 8: 잘못된 출석 기록 수정 (UPDATE)

Q. 주니의 3월 12일 등교 시간을 10시 정각으로 수정하기

```sql
UPDATE attendance 
SET start_time = '10:00' 
WHERE attendance_date = '2025-03-12' 
AND crew_id = (SELECT crew_id FROM crew WHERE nickname = '주니');
```

### 문제 9: 허위 출석 기록 삭제 (DELETE)

Q. 아론의 3월 12일 출석 기록 삭제하기

```sql
DELETE FROM attendance 
WHERE attendance_date = '2025-03-12' 
AND crew_id = (SELECT crew_id FROM crew WHERE nickname = '아론');
```

### 문제 10: 출석 정보 조회하기 (JOIN)

Q. `crew_id`를 기준으로 `nickname` 필드 값을 가져와서 함께 조회하기

```sql
SELECT c.nickname, a.attendance_date, a.start_time, a.end_time 
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id;
```

### 문제 11: `nickname`으로 쿼리 처리하기 (서브 쿼리)

Q. `nickname`을 입력하면 이를 기준으로 쿼리문 처리하기

```sql
SELECT * FROM attendance 
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '검프');
```

### 문제 12: 가장 늦게 하교한 크루 찾기

Q. 3월 5일에 가장 늦게 하교한 크루의 닉네임과 하교 시각 찾기

```sql
SELECT c.nickname, a.end_time 
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.attendance_date = '2025-03-05'
ORDER BY a.end_time DESC 
LIMIT 1;
```

## 집계 함수 실습

### 문제 13: 크루별로 '기록된' 날짜 수 조회

```sql
SELECT c.nickname, COUNT(a.attendance_date) AS attendance_days 
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
GROUP BY c.nickname;
```

### 문제 14: 크루별로 등교 기록이 있는(`start_time IS NOT NULL`) 날짜 수 조회

```sql
SELECT c.nickname, COUNT(a.start_time) AS present_days 
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.start_time IS NOT NULL
GROUP BY c.nickname;
```

(참고: `COUNT(컬럼명)`은 자동으로 NULL 값을 세지 않으므로 `WHERE a.start_time IS NOT NULL` 없이 `COUNT(a.start_time)`만 사용해도 동일한 결과를 얻을 수 있습니다.)

### 문제 15: 날짜별로 등교한 크루 수 조회

```sql
SELECT attendance_date, COUNT(crew_id) AS present_crew_count 
FROM attendance 
WHERE start_time IS NOT NULL
GROUP BY attendance_date;
```

### 문제 16: 크루별 가장 빠른 등교 시각(MIN)과 가장 늦은 등교 시각(MAX)

```sql
SELECT c.nickname, MIN(a.start_time) AS earliest_start, MAX(a.start_time) AS latest_start 
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
GROUP BY c.nickname;
```
