# 집계 함수 실습

---

## 문제 13: 크루별로 '기록된' 날짜 수 조회

```sql
SELECT crew.nickname, COUNT(*) AS attendance_count
FROM attendance
JOIN crew ON attendance.crew_id = crew.crew_id
GROUP BY attendance.crew_id, crew.nickname
ORDER BY attendance.crew_id;
```

---

## 문제 14: 크루별로 등교 기록이 있는(start_time IS NOT NULL) 날짜 수 조회

```sql
SELECT crew.nickname, COUNT(attendance.start_time) AS attendance_count
FROM attendance
JOIN crew ON attendance.crew_id = crew.crew_id
GROUP BY attendance.crew_id, crew.nickname
ORDER BY attendance.crew_id;
```

---

## 문제 15: 날짜별로 등교한 크루 수 조회

```sql
SELECT attendance_date, COUNT(*) AS crew_count
FROM attendance
GROUP BY attendance_date
ORDER BY attendance_date;
```

---

## 문제 16: 크루별 가장 빠른 등교 시각(MIN)과 가장 늦은 등교 시각(MAX)

```sql
SELECT crew.nickname,
       MIN(attendance.start_time) AS earliest_start,
       MAX(attendance.start_time) AS latest_start
FROM attendance
JOIN crew ON attendance.crew_id = crew.crew_id
GROUP BY attendance.crew_id, crew.nickname
ORDER BY attendance.crew_id;
```
