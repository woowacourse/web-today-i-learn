# DDL 실습

---

## 문제 1: 테이블 생성하기 (CREATE TABLE)

1. attendance 테이블은 중복된 데이터가 쌓이는 구조이다. 중복된 데이터는 어떤 컬럼인가?

   → `crew_id`와 `nickname`

2. attendance 테이블에서 중복을 제거하기 위해 crew 테이블을 만들려고 한다. 어떻게 구성해 볼 수 있을까?

   → `crew_id`와 `nickname`를 가지도록 한다

3. crew 테이블에 들어가야 할 크루들의 정보는 어떻게 추출할까? (hint: DISTINCT)

```sql
SELECT DISTINCT crew_id, nickname
FROM attendance
```

4. 최종적으로 crew 테이블 생성:

```sql
CREATE TABLE crew (
  crew_id  INT          NOT NULL,
  nickname VARCHAR(50) NOT NULL,
  PRIMARY KEY (crew_id)
);
```

5. attendance 테이블에서 크루 정보를 추출해서 crew 테이블에 삽입하기:

```sql
INSERT INTO crew (crew_id, nickname)
SELECT DISTINCT crew_id, nickname
FROM attendance
```

---

## 문제 2: 테이블 컬럼 삭제하기 (ALTER TABLE)

1. crew 테이블을 만들고 중복을 제거했다. attendance에서 불필요해지는 컬럼은?

   → `nickname`. 크루 정보는 crew_id만으로 연결할 수 있음

2. 컬럼을 삭제하려면 어떻게 해야 하는가?

```sql
ALTER TABLE attendance
DROP COLUMN nickname;
```

---

## 문제 3: 외래키 설정하기

attendance에서 관심사의 분리를 통해 crew 테이블을 별도로 만들었다. 따라서, 나중에 nickname이 필요하다면 crew 테이블에서 확인하면 된다.

그런데 잠재적인 문제가 남아 있다:

- 만약에 crew 테이블에는 crew_id가 12번인 크루가 존재하지 않지만, attendance 테이블에는 여전히 crew_id가 12번인 크루가 존재한다면?
  - 해당 크루가 중간에 퇴소했거나
  - 누군가의 실수에 의해 레코드가 삭제되었거나

```sql
ALTER TABLE attendance
ADD CONSTRAINT fk_attendance_crew
  FOREIGN KEY (crew_id) REFERENCES crew(crew_id);
```

---

## 문제 4: 유니크 키 설정

우아한테크코스에서는 닉네임의 '중복'이 엄연히 금지된다. 그런데 현재 테이블에는 중복된 닉네임이 담길 수 있다. crew 테이블의 결함을 어떻게 해결할 수 있을까?

```sql
ALTER TABLE crew
ADD CONSTRAINT unique_crew_nickname UNIQUE (nickname);
```
