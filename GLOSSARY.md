# FeDiT 용어 및 약어집

## 프로젝트와 모듈

| 표기 | 영문 원명 또는 한국어 명칭 | FeDiT에서의 의미 |
| --- | --- | --- |
| FeDiT | Federated Digital Twin · 연합 디지털 트윈 | ETRI의 공개 저장소 및 프로젝트 이름. 개별 디지털 트윈의 데이터와 기능을 연결해 함께 활용한다. |
| FDTFW | Federated Digital Twin Framework · 연합 디지털 트윈 프레임워크 | 루트 README에 쓰인 프레임워크 이름. OPFW, CDFW, OSFW의 역할을 소개한다. |
| CDFW | 데이터 처리 관련 모듈 | 연합에 필요한 메타데이터, 동기화, 충실도, 유효성 관리를 담당한다. |
| OPFW | 예측·분석 및 모델링 관련 모듈 | 이상 징후 추적, 예측 모델 관리, 물리 해석 모델링, 추론과 의사결정 지원 기능을 제공한다. |
| OSFW | 연합 서비스 개발·운영 관련 모듈 | 기존 트윈의 객체 정보와 시뮬레이션 기능을 재사용해 새 연합 서비스를 저작하고 운영하는 도구를 포함한다. |
| DTVS | 디지털 연합트윈 3차원 시각화 엔진 | 변환된 3D 형상(HMF)을 브라우저에서 WebGL로 렌더링해 CAD 모델을 조회·조작하게 하는 3차원 연합트윈 서비스 표출 모듈. |
| DTMR | Digital Twin Metadata Registry | 디지털 트윈 메타데이터를 등록·관리 레지스트리 모듈. |

## 핵심 개념

| 용어 | 설명 |
| --- | --- |
| 디지털 트윈 (DT, Digital Twin) | 현실의 객체나 시스템을 디지털 모델로 표현하고 관련 데이터를 연계해 상태를 파악하거나 분석하는 체계. |
| 트윈 연합 (Federation) | 서로 다른 트윈의 데이터와 기능을 연결해 여러 트윈에 걸친 분석이나 서비스를 구성하는 방식. |
| 상호운용성 (Interoperability) | 서로 다른 시스템이 데이터나 기능을 교환하고, 받은 정보를 각자의 처리 과정에서 활용할 수 있는 성질. |
| 디지털 객체 (Digital Object) | 트윈에서 관리하거나 연합 구성에 사용하는 디지털 표현 단위. 하나의 연합 서비스에서 여러 객체를 조합할 수 있다. |
| 연합 객체 구성 (Federated Object Composition) | 트윈의 디지털 객체를 조합해 연합 서비스에 필요한 객체 구성을 만드는 작업. |
| 메타데이터 (Metadata) | 트윈이나 데이터의 식별자, 속성 등 리소스를 등록하고 찾는 데 쓰는 설명 정보. |
| 데이터 동기화 (Data Synchronization) | 여러 출처에서 들어오는 관측이나 상태를 시간·공간 기준에 맞춰 함께 처리하는 작업. 카메라 동기화 엔진은 여러 관측을 하나의 3D 장면으로 구성한다. |
| 충실도 (Fidelity) | 디지털 표현이 대상이나 관측 상태를 목적에 필요한 정확도와 상세도로 반영하는 정도. CDFW에서 관리하는 항목이다. |
| 유효성 검증 (Validation) | 데이터가 기대 조건을 만족하고 분석 또는 연계에 활용할 수 있는지 확인하는 작업. CDFW에 이미지 및 센서 데이터 검증 관련 구성이 있다. |
| 온톨로지 (Ontology) | 분야의 개념과 관계를 명시한 모델. OPFW에는 이를 이용한 디지털 트윈 검색 구성이 있다. |
| 저작 도구 (Authoring Tool) | 서비스나 시뮬레이션을 만들 때 객체, 입력 조건, 계산 영역 등을 구성하는 도구. |
| 하이브리드 시뮬레이션 (Hybrid Simulation) | 서로 다른 모델이나 시뮬레이터를 연계해 하나의 시나리오를 실행하는 방식. |

## 연동·시뮬레이션·시각화 약어

| 표기 | 영문 원명 | FeDiT에서의 의미 |
| --- | --- | --- |
| API | Application Programming Interface | 프로그램이 데이터나 기능을 주고받는 인터페이스. 트윈·객체 관리와 해석 엔진 연동에 사용된다. |
| MSA | Microservices Architecture | 애플리케이션을 독립 서비스로 구성하는 방식. OPFW의 장치 API 게이트웨이와 오케스트레이션 경로에 나타난다. |
| MQTT | Message Queuing Telemetry Transport | 발행·구독 방식의 메시징 프로토콜. FederatedTwin의 데이터 연동 기술 중 하나다. |
| RTSP | Real-Time Streaming Protocol | 미디어 스트림을 제어하는 프로토콜. 지능형 동기화 엔진이 처리하는 카메라 입력에 쓰인다. |
| LOD | Level of Detail | 표현의 상세도 수준. 지능형 동기화 엔진의 서버 처리 흐름에서 `Rank/LOD`로 표시된다. |
| CAD | Computer-Aided Design | 컴퓨터 지원 설계. DTVS는 브라우저에서 CAD 모델을 조회하고 조작할 수 있게 한다. |
| STL | Stereolithography | 3D 형상의 표면을 삼각형 면으로 표현하는 파일 형식. OPFW 물리 해석 예제에서 유체·고체·입자 영역의 형상을 입력하는 데 사용한다. |
| WebGL | Web Graphics Library | 웹 브라우저에서 그래픽을 렌더링하는 API. DTVS가 3D 형상을 화면에 그릴 때 사용한다. |
| HMF | 문서에서 사용하는 3D 형상 파일 표기 | 변환된 3D 형상 데이터를 담아 DTVS의 브라우저 뷰어로 전달하는 형식. |
| CFD | Computational Fluid Dynamics | 전산유체역학. 유체 흐름 등을 수치적으로 해석하며, PPAT 웹 구현에서 관련 해석과 결과 시각화를 제공한다. |
| LBM | Lattice Boltzmann Method | 격자 볼츠만 방법. OPFW에서 다성분·다상 유동, 확산, 열전달 등 물리 해석에 사용한다. |
| DEM | Discrete Element Method | 개별요소법. 입자 단위의 거동을 계산하며, FeDiT에는 유체와 입자를 함께 해석하는 연성 모델이 있다. |
| VTK | Visualization Toolkit | 시각화 도구 및 관련 데이터 형식. PPAT 웹 구현에서 해석 결과에 사용하는 형식으로 언급된다. |
| CUDA | Compute Unified Device Architecture | NVIDIA GPU용 병렬 컴퓨팅 플랫폼. LBM 등 물리 해석을 GPU에서 가속하는 데 사용한다. |
| 다성분유동 | multi-component flow | 계면을 갖는 여러가지 성분의 유체의 움직임을 예측하는 솔버로 사용된다. |
