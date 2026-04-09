문제 1: 테이블 생성하기 (CREATE TABLE)
```sql
CREATE TABLE crew (
    crew_id INT NOT NULL AUTO_INCREMENT,
    nickname VARCHAR(50) NOT NULL,
    PRIMARY KEY (crew_id)
);
```

문제 2: 테이블 컬럼 삭제하기 (ALTER TABLE)
```sql
ALTER TABLE attendance
DROP nickname;
```

문제 3: 외래키 설정하기
```sql
ALTER TABLE attendance ADD FOREIGN KEY(crew_id) REFERENCES crew(crew_id)
ON DELETE CASCADE;
```
문제 4: 유니크 키 설정
```sql
ALTER TABLE crew ADD UNIQUE(nickname);
```

문제 5: 크루 닉네임 검색하기 (LIKE)
```sql
SELECT * FROM crew WHERE nickname LIKE "디%";
```
문제 6: 출석 기록 확인하기 (SELECT + WHERE)
```sql
SELECT attendance_id, nickname, attendance_date, start_time, end_time FROM attendance INNER JOIN crew ON attendance.crew_id = crew.crew_id
WHERE nickname = '어셔' AND attendance_date = '2025-03-06';
```
문제 7: 누락된 출석 기록 추가 (INSERT)
```sql
INSERT INTO attendance(crew_id, attendance_date, start_time, end_time)
SELECT crew_id, '2025-03-06', '09:31', '18:01' FROM crew WHERE nickname = '어셔';
```

문제 8: 잘못된 출석 기록 수정 (UPDATE)
```sql
UPDATE attendance JOIN crew ON attendance.crew_id = crew.crew_id SET start_time = '10:00'
WHERE nickname = '주니' AND attendance_date = '2025-03-12';
```
문제 9: 허위 출석 기록 삭제 (DELETE)
```sql
DELETE attendance FROM attendance JOIN crew ON attendance.crew_id = crew.crew_id 
WHERE crew.nickname = '아론' AND attendance.attendance_date = '2025-03-12';
```
문제 10: 출석 정보 조회하기 (JOIN)
```sql
SELECT attendance_id, attendance.crew_id, nickname, attendance_date, start_time, end_time FROM attendance 
JOIN crew ON attendance.crew_id = crew.crew_id;
```
문제 11: nickname으로 쿼리 처리하기 (서브 쿼리)
```sql
SELECT * from attendance WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '검프');
```
문제 12: 가장 늦게 하교한 크루 찾기
```sql
SELECT nickname, end_time FROM attendance JOIN crew ON attendance.crew_id = crew.crew_id 
WHERE attendance.attendance_date = '2025-03-06'
ORDER BY end_time DESC LIMIT 1;
```
문제 13: 크루별로 '기록된' 날짜 수 조회
```sql
SELECT nickname, COUNT(attendance_date) AS attendance_count
FROM attendance JOIN crew ON attendance.crew_id = crew.crew_id
GROUP BY nickname;
```
문제 14: 크루별로 등교 기록이 있는(start_time IS NOT NULL) 날짜 수 조회
```sql
SELECT nickname, COUNT(attendance_date) AS attendance_count FROM attendance
JOIN crew ON attendance.crew_id = crew.crew_id WHERE start_time IS NOT NULL
GROUP BY crew.crew_id, nickname ORDER BY attendance_count;
```
문제 15: 날짜별로 등교한 크루 수 조회
```sql
SELECT attendance_date, COUNT(crew_id) AS attendee_count FROM attendance
WHERE start_time IS NOT NULL GROUP BY attendance_date ORDER BY attendance_date;
```
문제 16: 크루별 가장 빠른 등교 시각(MIN)과 가장 늦은 등교 시각(MAX)
```sql
SELECT nickname, MIN(start_time) AS min_start_time, MAX(end_time) AS max_end_time FROM attendance
JOIN crew ON attendance.crew_id = crew.crew_id
GROUP BY crew.crew_id, nickname;
```