# FeDiT/OPFW 온톨로지 기반 디지털 트윈 검색

이 모듈은 연합 환경의 디지털 트윈 메타정보를 온톨로지 그래프로 변환하고, 이를 바탕으로 디지털 트윈을 검색·추천하는 기능을 제공합니다. 아래는 모듈의 개요, 폴더 구조, 실행 방법에 대한 설명입니다.

- **담당 기관**: 한국기술교육대학교
- **적용기술**: Java 17, Spring Boot, Neo4j(n10s), PostgreSQL, Kafka, Stellio(NGSI-LD), React, TypeScript, Vite
- **주요 역할**: 디지털 트윈 메타정보의 온톨로지 그래프 변환, 검색 규칙 등록, 디지털 트윈 검색·조합 추천 및 그래프 조회 화면 제공
- **상세 문서**: [연합트윈 기술해설서(온톨로지 기반 디지털트윈 검색)](doc/%EC%97%B0%ED%95%A9%ED%8A%B8%EC%9C%88%20%EA%B8%B0%EC%88%A0%ED%95%B4%EC%84%A4%EC%84%9C%28%EC%98%A8%ED%86%A8%EB%A1%9C%EC%A7%80_%EA%B8%B0%EB%B0%98_%EB%94%94%EC%A7%80%ED%84%B8%ED%8A%B8%EC%9C%88_%EA%B2%80%EC%83%89%29.pdf)



## 폴더 구조

```
/
├── BackEnd
│   └── src/searchRule
├── FrontEnd
│   └── src/ontology-converter-frontend
├── initResource
│   └── OntologyConverter
├── doc
├── release
└── README.md
```



## 폴더 설명

### **`BackEnd/src/searchRule`**
- **설명**: 온톨로지 변환·검색·규칙 API 백엔드 소스코드 저장
- **적용기술**: Java 17, Spring Boot, Gradle, Neo4j, PostgreSQL(JPA), Kafka, WebSocket
- **주요 역할**: NGSI-LD 엔티티 수집, Kafka 변경 이벤트 동기화, TTL 변환 및 Neo4j 적재, 검색 규칙 등록, 디지털 트윈 검색·추천
- **하위 폴더**:
  - `src/main/java/.../controller`: REST API (graph, ngsild, relationship, rule, search)
  - `src/main/java/.../service`, `serviceImpl`: 핵심 업무 로직
  - `src/main/java/.../neo4j`: Neo4j 엔티티, 리포지토리 및 동기화
  - `src/main/java/.../repository`: 검색 규칙 저장소(메모리), Kafka 메시지 처리 상태 저장(JPA)
  - `src/main/java/.../dev`: 개발·부하시험용 코드 (운영 미사용)
  - `src/main/resources`: 실행 환경별 설정 파일
  - `k6`: Stellio 처리량 부하시험 스크립트

### **`FrontEnd/src/ontology-converter-frontend`**
- **설명**: 온톨로지 검색 웹 프론트엔드 소스코드 저장
- **적용기술**: React 19, TypeScript, Vite, Tailwind CSS, daisyUI, TanStack Query, neovis.js
- **주요 역할**: 대시보드, 그래프 DB 조회, 온톨로지 변환, 데이터 추적 화면 제공
- **하위 폴더**:
  - `src/pages`: 화면별 소스 코드 (dashboard, graph-db, ontology, data-tracking 등)
  - `src/route`: 화면 경로 설정

### **`initResource/OntologyConverter`**
- **설명**: 전체 서비스를 Docker로 한 번에 실행하기 위한 배포 구성 저장
- **주요 역할**: Kafka, Stellio, Neo4j, PostgreSQL, 백엔드, 프론트엔드 컨테이너 일괄 실행
- **하위 폴더**:
  - `frontend`: 빌드된 프론트엔드 파일(`dist`)과 Nginx 설정

### **`doc`**
- **설명**: 기술해설서 등 문서화 파일 저장

### **`release`**
- **설명**: 릴리즈 파일 저장



## Docker 실행 방법

### **1. 사전 준비**
- Docker, Docker Compose v2
- JDK 17 (백엔드 빌드용)
- 아래 포트가 비어 있어야 합니다.
  - `8181`: 웹 화면 (Nginx)
  - `8888`: 백엔드 API
  - `7474` / `7687`: Neo4j 브라우저 / Bolt
  - `8085`: Stellio API Gateway
  - `8083` / `8084`: Stellio search-service / subscription-service
  - `5432` / `6543`: Stellio용 PostgreSQL / 온톨로지 변환기용 PostgreSQL
  - `29092`: Kafka

### **2. 소스 받기**
이 모듈은 `main` 브랜치에 포함되어 있습니다.

```bash
git clone https://github.com/etri/FeDiT.git
cd FeDiT/OPFW/ontology_digital_twin_search
```

### **3. 설정 (빌드 전에 먼저 수행)**
아래 파일의 `{...}` 자리표시자를 실제 값으로 교체합니다.
- `BackEnd/src/searchRule/src/main/resources/application-docker.properties`
  - `spring.neo4j.authentication.*`: Neo4j 계정 (`.env`의 `NEO4J_AUTH`와 같은 값)
  - `fedit.api.base-url`: 연동할 FeDiT API 주소
  - `cors.allowed-origins`: 접속을 허용할 프론트엔드 주소
- `initResource/OntologyConverter/.env`
  - `POSTGRES_USER`, `POSTGRES_PASS`: Stellio용 PostgreSQL 계정
  - `NEO4J_AUTH`: Neo4j 계정 (`아이디/비밀번호` 형식)
  - `OC_DB_USER`, `OC_DB_PASS`: 온톨로지 변환기용 PostgreSQL 계정
- `initResource/OntologyConverter/docker-compose.yml`
  - `stellio-postgres` healthcheck의 `{stellioDbId}`: `POSTGRES_USER`와 같은 값

※ `application-docker.properties`는 빌드 시 JAR 안에 포함되므로, 반드시 4단계 빌드 전에 수정합니다. 빌드 후에 수정했다면 다시 빌드해야 합니다.

※ `initResource/OntologyConverter/.env`는 저장소에 커밋되어 있는 파일입니다. 실제 비밀번호를 입력한 뒤에는 이 파일과 설정 파일을 커밋하지 않도록 주의합니다.

### **4. 백엔드 빌드**
배포용 Dockerfile은 빌드된 JAR 파일을 사용하므로, 빌드 후 `initResource/OntologyConverter`로 복사합니다.

```bash
cd BackEnd/src/searchRule
./gradlew clean bootJar -x test        # Windows: gradlew.bat clean bootJar -x test
cp build/libs/searchRule-0.0.1-SNAPSHOT.jar ../../../initResource/OntologyConverter/
cd ../../..
```

### **5. 실행**
```bash
cd initResource/OntologyConverter
docker compose up -d --build
docker compose ps                # 모든 컨테이너가 running 상태인지 확인
docker compose logs -f ontology-converter   # 백엔드 로그 확인
```

### **6. 초기 데이터 적재**
처음 실행하면 그래프가 비어 있으므로, FeDiT API에서 디지털 트윈 데이터를 가져와 적재합니다.

```bash
curl -X POST http://localhost:8888/api/v1/imports/initial
```

- 적재 순서: FeDiT API에서 디지털 트윈·디지털 객체 조회 → Stellio 등록 → Neo4j 동기화
- 적재 완료 후 웹 화면(`http://localhost:8181`)의 그래프 DB 화면에서 결과를 확인합니다.

※ 초기 적재는 **Stellio에 저장된 기존 엔티티를 모두 삭제한 뒤** 다시 등록합니다. 운영 중인 환경에서는 실행 전에 주의합니다.

※ 초기 적재에 사용하는 FeDiT API 주소는 `fedit.api.base-url` 설정이 아니라 소스 코드에 직접 지정되어 있습니다. `BackEnd/src/searchRule/src/main/java/.../serviceImpl/ngsildClientServiceImpl/NgsiLdTwinDataSource.java`의 `http://{fedtApiIp}:{fedtApiPort}`를 실제 주소로 바꾼 뒤 4단계부터 다시 수행합니다. FeDiT API에 접속할 수 없으면 초기 적재가 실패하고 그래프는 비어 있습니다.

### **7. 종료**
```bash
docker compose down              # 컨테이너 종료 (데이터 유지)
docker compose down -v           # 컨테이너 및 데이터(볼륨) 삭제
```

### **8. 접속 주소**
- 웹 화면: `http://localhost:8181`
- 백엔드 API: `http://localhost:8888/api/v1`
- Neo4j 브라우저: `http://localhost:7474`
- Stellio API Gateway (NGSI-LD): `http://localhost:8085/ngsi-ld/v1`

### **9. 프론트엔드 수정 시 참고**
- `initResource/OntologyConverter/frontend/dist`에는 이미 빌드된 파일이 들어 있습니다.
- 프론트엔드를 수정한 경우 `FrontEnd/src/ontology-converter-frontend`에서 `npm install`, `npm run build`를 실행한 뒤 생성된 `dist`를 `initResource/OntologyConverter/frontend/dist`에 복사합니다.
- 프론트엔드는 Vite 7을 사용하므로 Node.js 20.19 이상이 필요합니다. `FrontEnd/src/ontology-converter-frontend/Dockerfile`은 `node:18` 이미지를 사용하므로 그대로는 빌드되지 않을 수 있습니다.



## 주요 API

### **`/api/v1/graph`**
- `GET`: 현재 온톨로지 그래프 조회
- `PUT`: 그래프 다시 불러오기

### **`/api/v1/entities`, `/api/v1/imports`, `/api/v1/ontology`, `/api/v1/fedit`**
- `GET /api/v1/entities`, `/api/v1/entities/{id}`: NGSI-LD 엔티티 조회
- `GET /api/v1/entities/export`: 엔티티 JSON 내려받기
- `POST /api/v1/imports/initial`: 초기 데이터 적재 (기존 Stellio 엔티티 삭제 후 재등록)
- `POST /api/v1/ontology/imports`: 온톨로지 가져오기
- `GET /api/v1/fedit/digital-twins`: FeDiT 디지털 트윈 목록 조회
- `GET /api/v1/fedit/digital-twins/{twinId}/digital-objects`: 디지털 객체 목록 조회

### **`/api/v1/rules`**
- `POST /api/v1/rules`: 검색 규칙 등록 (현재 메모리에 저장되어 재시작 시 초기화됨)
- `POST /api/v1/rules/buildings/search`: 규칙 기반 조합 검색 예제. 요청 본문의 `city`, `type`, `status` 조건으로 센서가 설치된 건물을 검색

### **`/api/v1/search`**
- `GET /api/v1/search/entities`: 엔티티 검색
- `GET /api/v1/search/recommendations/combinations`: 디지털 트윈 조합 추천
- `GET /api/v1/search/recommendations/graph`: 추천 결과 그래프

### **`/api/v1/digital-twins`**
- `POST /api/v1/digital-twins/{twinId}/relationships`: 디지털 트윈 관계 등록


---
