# DB 실습 문제 풀이 (1~16)

---

## 문제 1: 테이블 생성하기 (CREATE TABLE)

### 중복 컬럼

* `nickname`

### crew 테이블 생성

```sql
CREATE TABLE crew (
  crew_id INT NOT NULL,
  nickname VARCHAR(50) NOT NULL,
  PRIMARY KEY (crew_id)
);
```

### crew 데이터 추출

```sql
SELECT DISTINCT crew_id, nickname
FROM attendance;
```

### crew 데이터 삽입

```sql
INSERT INTO crew (crew_id, nickname)
SELECT DISTINCT crew_id, nickname
FROM attendance;
```

---

## 문제 2: 컬럼 삭제 (ALTER TABLE)

```sql
ALTER TABLE attendance
DROP COLUMN nickname;
```

---

## 문제 3: 외래키 설정

```sql
ALTER TABLE attendance
ADD CONSTRAINT fk_attendance_crew
FOREIGN KEY (crew_id)
REFERENCES crew(crew_id);
```

---

## 문제 4: 유니크 키 설정

```sql
ALTER TABLE crew
ADD CONSTRAINT uk_crew_nickname
UNIQUE (nickname);
```

---

## 문제 5: 닉네임 검색 (LIKE)

```sql
SELECT *
FROM crew
WHERE nickname LIKE '디%';
```

---

## 문제 6: 출석 기록 확인

```sql
SELECT a.*
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE c.nickname = '어셔'
  AND a.attendance_date = '2025-03-06';
```

---

## 문제 7: 출석 기록 추가 (INSERT)

```sql
INSERT INTO attendance (crew_id, attendance_date, start_time, end_time)
VALUES (
  (SELECT crew_id FROM crew WHERE nickname = '어셔'),
  '2025-03-06',
  '09:31:00',
  '18:01:00'
);
```

---

## 문제 8: 출석 기록 수정 (UPDATE)

```sql
UPDATE attendance a
JOIN crew c ON a.crew_id = c.crew_id
SET a.start_time = '10:00:00'
WHERE c.nickname = '주니'
  AND a.attendance_date = '2025-03-12';
```

---

## 문제 9: 출석 기록 삭제 (DELETE)

```sql
DELETE a
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE c.nickname = '아론'
  AND a.attendance_date = '2025-03-12';
```

---

## 문제 10: JOIN으로 출석 정보 조회

```sql
SELECT c.nickname, a.attendance_date, a.start_time, a.end_time
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id;
```

---

## 문제 11: 서브쿼리로 조회

```sql
SELECT *
FROM attendance
WHERE crew_id = (
  SELECT crew_id
  FROM crew
  WHERE nickname = '검프'
);
```

---

## 문제 12: 가장 늦게 하교한 크루

```sql
SELECT c.nickname, a.end_time
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.attendance_date = '2025-03-05'
  AND a.end_time = (
    SELECT MAX(end_time)
    FROM attendance
    WHERE attendance_date = '2025-03-05'
  );
```

---

## 문제 13: 크루별 기록된 날짜 수

```sql
SELECT c.nickname, COUNT(*) AS recorded_days
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
GROUP BY c.crew_id, c.nickname;
```

---

## 문제 14: 크루별 출석 날짜 수 (start_time 기준)

```sql
SELECT c.nickname, COUNT(*) AS attendance_days
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.start_time IS NOT NULL
GROUP BY c.crew_id, c.nickname;
```

---

## 문제 15: 날짜별 출석 인원 수

```sql
SELECT attendance_date, COUNT(DISTINCT crew_id) AS crew_count
FROM attendance
WHERE start_time IS NOT NULL
GROUP BY attendance_date
ORDER BY attendance_date;
```

---

## 문제 16: 크루별 가장 빠른/늦은 등교 시간

```sql
SELECT c.nickname,
       MIN(a.start_time) AS earliest_start_time,
       MAX(a.start_time) AS latest_start_time
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.start_time IS NOT NULL
GROUP BY c.crew_id, c.nickname;
```

---
