## 문제 1: 테이블 생성하기 (CREATE TABLE)

### Q. attendance 테이블은 중복된 데이터가 쌓이는 구조이다. 중복된 데이터는 어떤 컬럼인가?
- **A.** `nickname`

---

### Q. attendance 테이블에서 중복을 제거하기 위해 crew 테이블을 만들려고 한다. 어떻게 구성해 볼 수 있을까?
```sql
CREATE TABLE crew (
  crew_id INT PRIMARY KEY,
  nickname VARCHAR(50) NOT NULL
);
```

### Q. crew 테이블에 들어가야 할 크루들의 정보는 어떻게 추출할까? (hint: DISTINCT)
```sql
SELECT DISTINCT crew_id, nickname
FROM attendance;
````

### Q. 최종적으로 crew 테이블 생성: CREATE
```sql
CREATE TABLE crew (
  crew_id INT PRIMARY KEY,
  nickname VARCHAR(50) NOT NULL
);
```

### Q. attendance 테이블에서 크루 정보를 추출해서 crew 테이블에 삽입하기: INSERT
```sql
INSERT INTO crew (crew_id, nickname)
SELECT DISTINCT crew_id, nickname
FROM attendance;
```


### 문제 2: 테이블 컬럼 삭제하기 (ALTER TABLE)
crew 테이블을 만들고 중복을 제거했다. attendance에서 불필요해지는 컬럼은?

컬럼을 삭제하려면 어떻게 해야 하는가?

```sql
ALTER TABLE attendance
DROP COLUMN nickname;
```

### 문제 3: 외래키 설정하기

attendance에서 관심사의 분리를 통해 crew 테이블을 별도로 만들었다. 따라서, 나중에 nickname이 필요하다면 crew 테이블에서 확인하면 된다.

그런데 잠재적인 문제가 남아 있다:

만약에 crew 테이블에는 crew_id가 12번인 크루가 존재하지 않지만, attendance 테이블에는 여전히 crew_id가 12번인 크루가 존재한다면?

```sql
ALTER TABLE attendance
ADD CONSTRAINT fk_attendance_crew
FOREIGN KEY (crew_id)
REFERENCES crew(crew_id);
```

### 문제 4: 유니크 키 설정

우아한테크코스에서는 닉네임의 '중복'이 엄연히 금지된다. 그런데 현재 테이블에는 중복된 닉네임이 담길 수 있다. crew 테이블의 결함을 어떻게 해결할 수 있을까?

```sql
ALTER TABLE crew
ADD CONSTRAINT unique_nickname UNIQUE (nickname);
```

### 문제 5: 크루 닉네임 검색하기 (LIKE)

3월 4일, 아침에 검프에게 어떤 크루가 상냥하게 인사했다. 그런데 검프도 구면인 것 같아서 닉네임 첫 글자가 디라는 건 떠올랐는데... 누구지?

```sql
SELECT *
FROM crew
WHERE nickname LIKE '디%';
```

### 문제 6: 출석 기록 확인하기 (SELECT + WHERE)

성실의 아이콘 어셔는 등굣길에 스마트폰을 떨어뜨리는 바람에 3월 6일에 등교/하교 버튼을 누르지 못했다. 담당 코치에게 빠르게 공유한 그를 구제하기 위해 검프가 출석 처리를 해 주려고 한다.

어셔: 안녕하세요 검프. 저는 3월 6일 09시 31분에 등교하고 18시 01분에 하교했습니다. 감사합니다.

일단, 정말로 어셔의 기록이 누락됐는지부터 확인해 보자.

```sql
SELECT *
FROM attendance
WHERE attendance_date = '2025-03-06'
AND crew_id = (
  SELECT crew_id FROM crew WHERE nickname = '어셔'
);
```

### 문제 7: 누락된 출석 기록 추가 (INSERT)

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
```sql
UPDATE attendance
SET start_time = '10:00'
WHERE attendance_date = '2025-03-12'
AND crew_id = (
  SELECT crew_id FROM crew WHERE nickname = '주니'
);
```

### 문제 9: 허위 출석 기록 삭제 (DELETE)
```sql
DELETE FROM attendance
WHERE attendance_date = '2025-03-12'
AND crew_id = (
  SELECT crew_id FROM crew WHERE nickname = '아론'
);
```

### 문제 10: 출석 정보 조회하기 (JOIN)
```sql
SELECT c.nickname, a.*
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id;
```

### 문제 11: nickname으로 쿼리 처리하기 (서브 쿼리)
```sql
SELECT *
FROM attendance
WHERE crew_id = (
  SELECT crew_id
  FROM crew
  WHERE nickname = '검프'
);
```

### 문제 12: 가장 늦게 하교한 크루 찾기
```sql
SELECT c.nickname, a.end_time
FROM attendance a
JOIN crew c ON a.crew_id = c.crew_id
WHERE a.attendance_date = '2025-03-05'
ORDER BY a.end_time DESC
LIMIT 1;
```

### 문제 13: 크루별로 '기록된' 날짜 수 조회
```sql
SELECT crew_id, COUNT(*) AS days
FROM attendance
GROUP BY crew_id;
```

### 문제 14: 크루별로 등교 기록이 있는 날짜 수 조회
```sql
SELECT crew_id, COUNT(*) AS days
FROM attendance
WHERE start_time IS NOT NULL
GROUP BY crew_id;
```

### 문제 15: 날짜별로 등교한 크루 수 조회
```sql
SELECT attendance_date, COUNT(*) AS crew_count
FROM attendance
WHERE start_time IS NOT NULL
GROUP BY attendance_date;
```

### 문제 16: 크루별 가장 빠른 등교 시각(MIN)과 가장 늦은 등교 시각(MAX)
```sql
SELECT crew_id,
       MIN(start_time) AS earliest,
       MAX(start_time) AS latest
FROM attendance
GROUP BY crew_id;
```


