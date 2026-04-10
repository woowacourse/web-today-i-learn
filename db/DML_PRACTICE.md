# DML(CRUD) 실습

---

## 문제 5: 크루 닉네임 검색하기 (LIKE)

3월 4일, 아침에 검프에게 어떤 크루가 상냥하게 인사했다. 그런데 검프도 구면인 것 같아서 닉네임 첫 글자가 `디` 라는 건 떠올랐는데... 누구지?

```sql
SELECT nickname
FROM crew
WHERE nickname LIKE '디%';
```

---

## 문제 6: 출석 기록 확인하기 (SELECT + WHERE)

`성실`의 아이콘 어셔는 등굣길에 스마트폰을 떨어뜨리는 바람에 3월 6일에 등교/하교 버튼을 누르지 못했다. 담당 코치에게 빠르게 공유한 그를 구제하기 위해 검프가 출석 처리를 해 주려고 한다.

> 어셔: 안녕하세요 검프. 저는 3월 6일 09시 31분에 등교하고 18시 01분에 하교했습니다. 감사합니다.  
> 검프: 네 ^^;;; (이거 어쩌나...)

일단, 정말로 어셔의 기록이 누락됐는지부터 확인해 보자.

```sql
SELECT crew_id FROM crew WHERE nickname = '어셔';

SELECT * FROM attendance
WHERE crew_id = 어셔의 ID
  AND attendance_date = '2025-03-06';
```

---

## 문제 7: 누락된 출석 기록 추가 (INSERT)

확인해 보니, 어셔는 그날 출석 체크를 하지 못한 것이 사실로 드러났다. 사후 처리를 위해 출석을 추가해야 하는데 어떻게 추가해야 할까?

```sql
INSERT INTO attendance (crew_id, attendance_date, start_time, end_time)
VALUES (어셔의 ID, '2025-03-06', '09:31', '18:01');
```

---

## 문제 8: 잘못된 출석 기록 수정 (UPDATE)

주니는 3월 12일 10시 정각에 캠퍼스에 도착했지만, `등교 버튼`을 누르는 것을 깜빡하고 데일리 미팅에 참여했다. 뒤늦게야 알게 됐는데 시각은 10시 5분... 지각 처리가 되는 시점이었다.

> 주니: 검프~! 제가 3월 12일 10시 정각에 캠퍼스에 도착했는데 깜빡하고 등교 버튼을 늦게 눌렀어요. 나중에 확인해 보니까 10시 5분이더라구욥ㅠ 👉🏻👈🏻 ... 죄송한데 한 번만 출석 처리 해주실 수 있을까욥??? 🥹🥹  
> 검프: 네 ^^;;; (그냥 지각 처리하면 안 되나ㅠㅠ)

```sql
UPDATE attendance
SET start_time = '10:00'
WHERE crew_id = 주니의 ID
  AND attendance_date = '2025-03-12';
```

---

## 문제 9: 허위 출석 기록 삭제 (DELETE)

시력은 좋지 않지만, 평소 눈썰미가 좋은 검프는 `아론`이 3월 12일에 캠퍼스에 도착하지 않은 점을 깨달았다. 그런데 무슨 이유에서인지 그날 출석 처리가 되어 있는 것을 우연히 발견했다.

> 검프: 아론...? 3월 12일에는 안 나오셨잖아요? 그날 구구한테 물어보니까 안 나오셨다던데...  
> 아론: 앗.. 죄송해요 ㅜㅜ  
> 검프: 해당 기록은 제가 지우겠습니다..

> ⚠️ warning: 실습을 위해 연출된 상황이며, 실제로 허위 출석을 시도하는 경우 Honor Code 위반으로 즉시 퇴소 조치된다.

```sql
DELETE FROM attendance
WHERE crew_id = 아론의 ID
  AND attendance_date = '2025-03-12';
```

---

## 문제 10: 출석 정보 조회하기 (JOIN)

검프는 SQL이 익숙지 않아 crew 테이블에서 먼저 닉네임을 검색하고 해당 아이디 값을 찾아 직접 WHERE문에서 crew_id 항목의 값을 수동으로 입력해서 출석 기록을 조회했다. 그런데 crew 테이블에서 crew_id를 기준으로 nickname 필드 값을 가져와서 함께 조회할 수도 있지 않을까?

```sql
SELECT crew.nickname, attendance.attendance_date, attendance.start_time, attendance.end_time
FROM attendance
JOIN crew ON attendance.crew_id = crew.crew_id
ORDER BY crew.crew_id, attendance.attendance_date;
```

---

## 문제 11: nickname으로 쿼리 처리하기 (서브 쿼리)

검프는 SQL이 익숙지 않아 crew 테이블에서 먼저 닉네임을 검색하고 해당 아이디 값을 찾아 직접 WHERE문에서 crew_id 항목의 값을 수동으로 입력했다. 그런데 nickname을 입력하면 이를 기준으로 쿼리문을 처리할 수도 있지 않을까?

```sql
SELECT *
FROM attendance
WHERE crew_id = (SELECT crew_id FROM crew WHERE nickname = '검프');
```

---

## 문제 12: 가장 늦게 하교한 크루 찾기

3월 6일, 검프는 우연히 아침에 일찍 눈을 떴다. 상쾌하게 일찍 출근하기로 마음을 먹고 캠퍼스로 향했다. 검프가 가장 먼저 도착했다. 하지만, 경비 처리가 되어 있지 않은 걸 확인했다. 전날(3월 5일) 가장 늦게 하교한 크루를 찾아 DM을 보내려고 하는데 크루의 닉네임과 하교 시각은 어떻게 찾을 수 있을까?

```sql
SELECT crew.nickname, attendance.end_time
FROM attendance
JOIN crew ON attendance.crew_id = crew.crew_id
WHERE attendance.attendance_date = '2025-03-05'
ORDER BY attendance.end_time DESC
LIMIT 1;
```
