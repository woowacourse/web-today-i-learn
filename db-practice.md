# DB - 실습

## DDL 실습

### 문제 1: 테이블 생성하기

1. attendance 테이블은 중복된 데이터가 쌓이는 구조이다. 중복된 데이터는 어떤 컬럼인가?
    - `crew_id`, `nickname`이 중복된다.


2. attendance 테이블에서 중복을 제거하기 위해 crew 테이블을 만들려고 한다. 어떻게 구성해 볼 수 있을까?
   - 크루의 고유 정보를 관리하는 테이블로, `crew_id`와 `nickname` 컬럼으로 구성한다.


3. crew 테이블에 들어가야 할 크루들의 정보는 어떻게 추출할까? (hint: DISTINCT)
    - 중복 제거를 위해 `DISTINCT`를 사용한다.

```mysql
SELECT DISTINCT crew_id, nickname FROM attendance; 
```


4. 최종적으로 crew 테이블 생성:

```mysql
    CREATE TABLE crew (
        `crew_id` INT NOT NULL,
        `nickname` VARCHAR(50) NOT NULL,
        PRIMARY KEY (`crew_id`)
        );
```


5. attendance 테이블에서 크루 정보를 추출해서 crew 테이블에 삽입하기:

```mysql
    INSERT INTO crew (crew_id, nickname)
    SELECT DISTINCT crew_id, nickname
    FROM attendance;
```


### 문제 2: 테이블 컬럼 삭제하기

1. crew 테이블을 만들고 중복을 제거했다. attendance에서 불필요해지는 컬럼은?
    - `nickname` (crew 테이블에서 관리하므로 중복됨)


2. 컬럼을 삭제하려면 어떻게 해야 하는가?

```mysql
    ALTER TABLE attendance DROP COLUMN nickname;
 ```

### 문제 3: 외래키 설정하기

- `attendance` 테이블이 `crew` 테이블을 참조하도록 설정

```mysql
ALTER TABLE attendance 
ADD FOREIGN KEY (crew_id) 
REFERENCES crew(crew_id);
```

### 문제 4: 유니크 키 설정

- 닉네임 중복 방지를 위한 제약 조건

```mysql
ALTER TABLE crew
ADD UNIQUE (nickname);
```

## DML (CRUD) 실습

### 문제 5: 크루 닉네임 검색하기
```mysql
SELECT nickname
FROM crew
WHERE nickname LIKE '디%';
```

### 문제 6: 출석 기록 확인하기
```mysql
SELECT crew_id
FROM crew
WHERE nickname LIKE '어셔';
```
=> 조회 결과가 없으므로 해당 크루는 존재하지 않음

### 문제 7: 누락된 출석 기록 추가
```mysql
INSERT INTO crew (crew_id, nickname)
VALUES (13, '어셔');

INSERT INTO attendance (crew_id, attendance_date, start_time, end_time)
VALUES (13, '2025-03-06', '09:31', '18:01');
```

### 문제 8: 잘못된 출석 기록 수정
```mysql
INSERT INTO crew (crew_id, nickname) 
VALUES (14, '주니');
```

주니 추가

```mysql
INSERT INTO attendance (crew_id, attendance_date, start_time, end_time) 
VALUES (14, '2025-03-12', '10:05', '18:00'); 
```

주니 출석 추가
```mysql
UPDATE attendance
SET start_time = '10:00'
WHERE crew_id = 14 AND attendance_date = '2025-03-12';
```

주니 출석 갱신

=> 잘못 입력된 등교 시간을 수정

### 문제 9: 허위 출석 기록 삭제

```mysql
INSERT INTO crew (crew_id, nickname) 
VALUES (15, '아론');
```

```mysql
INSERT INTO attendance (crew_id, attendance_date, start_time, end_time) 
VALUES (15, '2025-03-12', '10:00', '18:00'); 
```

```mysql
DELETE FROM attendance
WHERE crew_id = 15 AND attendance_date = '2025-03-12';
```

=> 잘못된(허위) 출석 기록 삭제

### 문제 10: 출석 정보 조회하기

```mysql
SELECT c.nickname, a.attendance_date, a.start_time, a.end_time
FROM crew AS c
INNER JOIN attendance AS a ON c.crew_id = a.crew_id;
```

### 문제 11: nickname으로 쿼리 처리하기
```mysql
SELECT * FROM attendance 
WHERE crew_id = ( SELECT crew_id FROM crew WHERE nickname = '검프' );
```

### 문제 12: 가장 늦게 하교한 크루 찾기
```mysql
SELECT c.nickname, a.end_time
FROM crew AS c
INNER JOIN attendance AS a ON c.crew_id = a.crew_id
WHERE a.attendance_date = '2025-03-05'
ORDER BY a.end_time DESC
LIMIT 1;
```

## 집계 함수 실습

### 문제 13: 크루별로 '기록된' 날짜 수 조회
```mysql
SELECT crew_id, COUNT(attendance_date)
FROM attendance
GROUP BY crew_id;
```

### 문제 14: 크루별로 등교 기록이 있는 (start_time IS NOT NULL) 날짜 수 조회
```mysql
SELECT crew_id, count(attendance_date)
FROM attendance
WHERE start_time IS NOT NULL
GROUP BY crew_id;
```

### 문제 15: 날짜별로 등교한 크루 수 조회
```mysql
SELECT attendance_date, count(crew_id)
FROM attendance
GROUP BY attendance_date;
```

### 문제 16: 크루별 가장 빠른 등교 시각(MIN)과 가장 늦은 등교 시각(MAX)
```mysql
SELECT crew_id, MIN(start_time), MAX(start_time)
FROM attendance
GROUP BY crew_id;
```
## 생각해 보기

### 1. SQL 실습 관련

1. 기본키란 무엇이고 왜 필요한가?
    - 테이블에서 각 레코드를 유일하게 식별하는 값
    - 데이터 조회, 관계 설정, 중복 방지를 위해 필요하다.

2. MySQL에서 사용되는 AUTO_INCREMENT는 왜 필요할까?
    - 고유한 값을 자동 생성하여 중복 및 실수 가능성을 줄이고 관리 부담을 낮춘다.

3. 학생이 등교는 했지만 하교 버튼을 누르지 않았을 때, end_time에 NULL이 저장된다. NULL 값을 처리할 때 주의할 점은?
    - NULL은 “값이 없음”을 의미하므로 일반 값과 다르게 처리해야 하며, 비즈니스 로직에서 별도의 상태로 고려해야 한다.

4. crew와 attendance 테이블의 관계를 ER 다이어그램으로 시각화해보자. 이 관계를 일상 생활의 예시로 비유한다면 어떤 것이 있을까?
    - 1:N 관계
    - crew(1) : attendance(N)
    - 한 명의 크루가 여러 출근 기록을 가지는 구조

### 2. DB 개념 연결

5. 출석 시스템에서 동시에 100명이 등교 버튼을 누른다면 어떤 일이 일어날까? 이 문제를 2026 공통강의 - DB에서 배운 트랜잭션과 ACID 속성으로 설명해보자.
    - 원자성 위반: 일부만 저장됨
    - 일관성 깨짐: 중복 데이터 발생
    - 격리성 부족: 서로의 작업 덮어씀 (Race Condition)

6. 출석 데이터가 파일(CSV)이 아닌 데이터베이스에 저장되는 이유는 무엇일까? 파일 시스템으로 출석을 관리했다면 어떤 문제가 생길까?
    - 파일 시스템
        - 동시성 처리 어려움
        - 데이터 무결성 보장 어려움
    - DB
        - 트랜잭션 지원
        - 동시성 제어
        - 인덱스를 통한 빠른 조회 가능
        - 무결성 보장

7. 출석 데이터를 관계형 DB가 아닌 NoSQL(예: MongoDB)로 저장한다면 테이블 구조가 어떻게 달라질까? 어떤 장단점이 있을까?
    - JSON 구조로 저장 => JOIN 없이 조회 가능
    - 장점: 유연성, 빠른 조회
    - 단점: 데이터 중복 가능, 정합성 관리 어려움


## 3. 더 생각해 보기 (심화)

1. 왜 crew 테이블에서 nickname을 기본키로 하지 않은 걸까? attendance 테이블에 attendance_id가 존재하는 이유는 무엇일까?
   - `nickname`은 사용자가 변경할 수 있는 값이므로 기본키로 적합하지 않다.
   - 기본키는 유일하고, 절대 변경되지 않는 값이어야 한다.
   - 따라서 의미를 가지지 않는 대리키(crew_id)를 사용하는 것이 안정적이다.
   - `attendance` 테이블에서 `attendance_id`를 별도로 두는 이유는 하나의 크루가 여러 출석 기록을 가질 수 있기 때문에 각 출석 데이터를 개별적으로 식별하기 위함이다.


2. 데이터베이스 제약 조건 중 RESTRICT, CASCADE는 무엇인가?
   - `RESTRICT`
     - 자식 테이블에서 참조 중인 데이터가 존재하면 부모 데이터 삭제를 막는다.
     - 데이터 무결성을 강하게 유지할 수 있다. 
   
   - `CASCADE`
     - 부모 데이터가 삭제되면 이를 참조하는 자식 데이터도 함께 삭제된다.
     - 관련 데이터를 자동으로 정리할 수 있지만, 의도치 않은 삭제에 주의해야 한다.


3. 다음 두 쿼리는 동일한 결과를 반환하지만 성능에 차이가 있다. 어떤 차이가 있으며, 어떤 상황에서 각각 유리할까?
    ```
    -- 쿼리 1: 서브쿼리 사용
    SELECT * FROM attendance WHERE crew_id IN (SELECT crew_id FROM crew WHERE nickname LIKE '네%');
    
    -- 쿼리 2: JOIN 사용
    SELECT a.* FROM attendance a JOIN crew c ON a.crew_id = c.crew_id WHERE c.nickname LIKE '네%';
    ```
   
- 서브쿼리
   - 내부 쿼리를 먼저 실행하여 결과 집합을 생성한 뒤 외부 쿼리에서 사용
   - 구조가 단순하고 직관적
   - 데이터 양이 많을 경우 비효율적일 수 있음
   

- JOIN
    - 두 테이블을 결합하여 한 번에 처리
    - 옵티마이저가 실행 계획과 인덱스를 활용하여 최적화 가능
    - 일반적으로 대용량 데이터에서 더 빠름

    
4. attendance 테이블을 완전히 정규화하면 어떤 장점이 있을까? 반대로 일부 비정규화를 적용한다면 어떤 쿼리 성능 이점을 얻을 수 있을까?
- 정규화 장점
  - 데이터 중복 최소화
  - 데이터 일관성 유지
  - 수정/삭제 시 이상 현상 방지


- 비정규화 장점
  - JOIN 연산 감소
  - 조회 성능 향상 (특히 읽기 중심 시스템)
  - 쿼리 단순화


5. 출석 시스템이 수백 명의 사용자에 의해 동시에 접근된다면, 연결 풀링(connection pooling)은 무엇이고 왜 필요한가?
- Connection Pooling은 DB 연결을 미리 생성해두고 재사용하는 방식이다.
- 요청마다 DB 연결을 생성/종료하면 비용이 크기 때문에 성능이 저하된다.
   
- 커넥션 풀을 사용하는 경우 :
   - 빠른 응답 속도
   - 자원 효율적 사용
   - 동시 요청 처리 성능 향상


6. 실습에서 수행한 INSERT, UPDATE, DELETE를 하나의 트랜잭션으로 묶는다면 어떻게 작성할 수 있을까? 만약 DELETE 도중 오류가 발생하면 앞서 수행한 INSERT와 UPDATE는 어떻게 되어야 할까?
    - 예시
    ```
    START TRANSACTION;

    INSERT INTO attendance ...;
    UPDATE crew ...;
    DELETE FROM attendance ...;

    COMMIT;
    ```
   
- 여러 작업을 하나의 트랜잭션으로 묶으면 모두 성공하거나 모두 실패해야 한다. (Atomicity)