# mcp-server: 연합 디지털 트윈 MCP 서버

FeDiT의 연합 디지털 트윈 기능을 [MCP(Model Context Protocol)](https://modelcontextprotocol.io) 도구로 제공하는 서버와, 이 도구를 호출하는 LLM 에이전트 예제 클라이언트입니다.
LLM 에이전트가 자연어 요청을 받아 디지털 트윈(DT)·디지털 객체(DO)·연합 디지털 트윈(FDT)·연합 디지털 객체(FDO)를 조회하고 등록하며, 연합 시뮬레이션을 실행하고 FDO에 제어 명령을 보낼 수 있습니다.

## 구성

| 파일 | 역할 |
| --- | --- |
| `src/mcp_federated_twin_server.py` | FastMCP 기반 MCP 서버. FeDiT의 Connector·Brain REST API를 MCP 리소스와 도구로 감쌉니다. SSE 방식, 포트 8000 |
| `src/templates.py` | 등록·제어 요청 본문(payload) 생성 함수 |
| `src/client_chatbot.py` | LangGraph 기반 단일 에이전트 챗봇 예제. MCP 서버의 도구를 불러와 대화형으로 호출하며, Gradio 화면(포트 7860)을 제공합니다 |

```mermaid
flowchart LR
  U[사용자] -->|자연어| C[client_chatbot.py<br/>LangGraph 에이전트 · Gradio]
  C -->|MCP · SSE :8000| S[mcp_federated_twin_server.py]
  S -->|REST :1219| CN[federatedDigitalConnector<br/>DT · DO]
  S -->|REST :1213| BR[federatedDigitalBrain<br/>FDT · FDO · 시뮬레이션]
```

## 제공 기능

**리소스**

| URI | 내용 |
| --- | --- |
| `fedit://digital-twins` | 등록된 모든 디지털 트윈 |
| `fedit://digital-twins/{digital_twin_id}/digital-objects` | 디지털 트윈에 속한 디지털 객체 |
| `fedit://federated-twins` | 등록된 모든 연합 디지털 트윈 |
| `fedit://federated-twins/{federated_twin_id}/federated-digital-objects` | 연합 디지털 트윈에 속한 연합 디지털 객체 |

**도구**

| 분류 | 도구 |
| --- | --- |
| 조회 | `list_digital_twins`, `list_digital_objects`, `list_federated_digital_twins`, `list_federated_digital_objects`, `get_parent_digital_twin` |
| 등록 | `register_digital_twin_auto`, `register_digital_object_auto`, `register_federated_twin_auto`, `register_federated_object_auto` |
| 데이터 | `get_do_latest_data`, `get_do_data_time`, `get_fdo_latest_data`, `get_fdo_data_time` |
| 시뮬레이션 | `list_simulations`, `register_simulation`, `execute_simulation`, `stop_simulation`, `resume_simulation`, `get_simulation_result` |
| 제어 | `control_federated_digital_object` |

## 실행 방법

필요 조건: Python 3.12 이상, [uv](https://docs.astral.sh/uv/), 실행 중인 FeDiT `federatedDigitalConnector`와 `federatedDigitalBrain`, 예제 클라이언트용 OpenAI API 키

1. **서버 주소 설정.** `src/mcp_federated_twin_server.py`의 `HOST`를 Connector·Brain이 동작하는 서버 주소로 바꿉니다.
2. **의존성 설치.**
   ```bash
   cd CDFW/synchronization_management/mcp-server
   uv sync
   ```
3. **MCP 서버 실행.** `src`에서 실행해야 `templates.py`를 불러올 수 있습니다.
   ```bash
   cd src
   uv run python mcp_federated_twin_server.py   # http://localhost:8000/sse
   ```
4. **예제 클라이언트 실행.** 같은 `src` 폴더에 `.env` 파일을 만들고 `OPENAI_API_KEY=<키>`를 넣은 뒤, 다른 터미널에서 실행합니다.
   ```bash
   cd src
   uv run python client_chatbot.py              # http://localhost:7860
   ```

예제 클라이언트의 기본 모델은 `gpt-4o-mini`입니다. 다른 MCP 클라이언트(Claude Desktop 등)에서도 `http://<서버>:8000/sse`로 연결해 같은 도구를 쓸 수 있습니다.


## 라이선스

FeDiT 저장소의 [LGPL-2.1](../../../LICENSE)을 따릅니다.
