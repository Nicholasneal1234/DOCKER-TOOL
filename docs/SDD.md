# 軟體設計文件 (Software Design Document - SDD)
## 專案名稱：Local Docker PWA Manager

**版本：** 1.1.0  
**作者：** Jason 
**日期：** 2026-05-05
**更新：** 2026-05-05 — 新增 Pull Image、Create Volume 功能規格；新增專案結構章節

---

## 1. 專案概觀 (Project Overview)

### 1.1 目的
建立一個基於 Web 技術的輕量化 Docker 管理工具，讓開發者能透過直覺的 UI 介面操作本地 Docker 容器，無需依賴沉重的桌面應用程式。

### 1.2 目標用戶
*   習慣使用網頁工具的前端工程師。
*   需要快速切換、重啟容器的開發人員。
*   偏好自定義工具與輕量化工作環境的使用者。

---

## 2. 系統架構 (System Architecture)

### 2.1 技術棧 (Tech Stack)
*   **框架:** Nuxt 3.16 (Vue 3.5)
*   **伺服器引擎:** Nitro (Node.js runtime)
*   **Docker 通訊:** [Dockerode](https://github.com/apocas/dockerode) ^4.0.4 (Node.js SDK)
*   **CSS Framework:** @nuxtjs/tailwindcss ^6.14.0
*   **State Management:** Pinia ^2.3.1 / @pinia/nuxt ^0.9.0
*   **PWA Module:** @vite-pwa/nuxt ^0.10.6
*   **Terminal:** @xterm/xterm ^5.5.0 / @xterm/addon-fit ^0.10.0
*   **System Info:** systeminformation ^5.25.11
*   **Node.js:** ^22.22.1

### 2.1.1 package.json

```json
{
  "name": "docker-tool",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "nuxt build",
    "dev": "nuxt dev",
    "generate": "nuxt generate",
    "preview": "nuxt preview",
    "postinstall": "nuxt prepare"
  },
  "dependencies": {
    "@pinia/nuxt": "^0.9.0",
    "@vite-pwa/nuxt": "^0.10.6",
    "@xterm/addon-fit": "^0.10.0",
    "@xterm/addon-web-links": "^0.11.0",
    "@xterm/xterm": "^5.5.0",
    "dockerode": "^4.0.4",
    "nuxt": "^3.16.2",
    "pinia": "^3.0.4",
    "systeminformation": "^5.25.11",
    "vue": "^3.5.13",
    "vue-router": "^4.5.0",
    "xterm": "^5.3.0"
  },
  "devDependencies": {
    "@nuxtjs/tailwindcss": "^6.14.0",
    "@types/dockerode": "^3.3.38",
    "@types/node": "^22.15.3",
    "typescript": "^5.8.3",
    "vite-plugin-vue-inspector": "^5.4.0"
  }
}
```

### 2.2 資料流向
1.  **Frontend (PWA):** 運行於瀏覽器，透過 `useFetch` 發送請求至 Nitro API。
2.  **Backend (Nitro):** 運行於本地 Node.js 環境，透過 Unix Socket (`/var/run/docker.sock`) 直接與 Docker Daemon 通訊。
3.  **Real-time Stream:** 利用 WebSocket 或 Server-Sent Events (SSE) 將 Docker Logs 實時推送到 UI。

---

## 3. 功能需求 (Functional Requirements)

### 3.1 核心功能 (MVP)
*   **容器列表:** 顯示所有容器狀態 (ID, Name, Image, Status, Ports)。
*   **生命週期控制:** 一鍵執行 Start, Stop, Restart, Remove。
*   **即時日誌:** 能夠在介面上看到 log 的資料內容，log 的資料預設存放在 D/docker-tool/log 下，每則 log 根據 lever 存放在對應的 lver 資料曾下，比如說 info level log 存放的位置在 D/docker-tool/log/info 下，使用者在操作新增、刪除 image container 以及啟動和暫停 container 的時候都會有 log

### 3.2 進階功能
*   **映像檔管理:** 檢視、刪除本地 Images，清理虛懸映像檔 (Dangling Images)。
*   **資源監控:** 實時顯示 CPU 與 Memory 使用率百分比。
*   **Pull Image（拉取映像檔）:**
    *   使用者在 Overview 頁面或 Images 頁面的快捷操作區輸入 `image:tag`（例如 `nginx:latest`）後觸發拉取。
    *   拉取進度透過 SSE 串流即時顯示每個 Layer 的 `status / progressDetail`。
    *   操作結果寫入應用日誌 (`info` / `error` level)。
*   **Create Volume（建立數據卷）:**
    *   使用者在 Overview 頁面或 Volumes 頁面的快捷操作區填寫 Volume 名稱與 Driver（預設 `local`）後建立。
    *   建立結果寫入應用日誌 (`info` / `error` level)。
*   **快速終端:** 整合 `xterm.js` 進入容器內部的 Shell。
*   **快速終端流程:** 
1. 前端 (UI): 使用者在 xterm.js 視窗輸入一個字元（例如 L）。

2. 傳輸 (WebSocket): 前端透過 WebSocket 把這個 L 傳給你的 Nuxt 3 (Nitro) 後端。

3. 後端 (Nitro + Dockerode):
* 後端使用 dockerode 呼叫 Docker API 的 exec 功能。
* 後端會拿到一個 Stream (串流)，這個串流直接連向容器內的 Bash。
* 後端把 L 寫進這個串流。

4. 回傳: 容器執行後回傳結果，後端再經由 WebSocket 傳回給前端，xterm.js 把結果畫出來。

---

## 4. UI Component & Layout Specification

### 0. UI 設計稿（HTML）

#### 0.1 設計稿位置

所有 UI 設計稿以靜態 HTML 檔案存放於 `ui/design/` 目錄：

| 頁面 | 檔案路徑 |
| :--- | :--- |
| Overview | `ui/design/01-overview.html` |
| Containers | `ui/design/02-containers.html` |
| Images | `ui/design/03-images.html` |
| Volumes | `ui/design/04-volumes.html` |
| Networks | `ui/design/05-networks.html` |
| Logs | `ui/design/06-logs.html` |
| 共用樣式 | `ui/design/shared.css` |

#### 0.2 使用方式

實作每個 UI component 前，直接讀取對應的 HTML 檔案，依其 layout、顏色、間距、文字等資訊開始實作。

### 1. Layout: Sidebar Navigation
- **System Status Indicator**: 
    - `Docker Daemon Status`: 顯示與本地 Docker Socket 的連線狀態。
    - **Effect**: 動態呼吸燈效果 (Pulse Animation)。
- **Navigation Links**:
    - `Overview`: 系統全局狀態儀表板。
    - `Containers`: 容器清單與生命週期管理。
    - `Images`: 本地鏡像管理。
    - `Volumes`: 數據卷管理。
    - `Networks`: 網路配置管理。

### 2. View: Overview
- **Statistic Cards**:
    - Metrics: `Running`, `Stopped`, `Images`, `Volumes`。
    - Features: 包含進度條 (Progress Bar) 與 趨勢變化 (Trend indicators)。
- **Host Resources Panel**:
    - Data: CPU、記憶體、磁碟使用率。
    - Update Frequency: 每 3 秒動態更新 (SSE/WebSocket)。
- **Network Monitor**: 
    - 顯示即時上傳 (Upload) 與下載 (Download) 速率。
- **Active Containers Quick View**: 
    - 顯示最近活躍容器。
    - Interaction: 點擊任一 Row 開啟 `Log Modal`。
- **Quick Actions Panel（快捷操作區）**:
    - **Pull Image**:
        - 入口：`Pull Image` 按鈕，點擊後展開 Modal。
        - Modal 欄位：`Image Name` 輸入框（Placeholder: `nginx:latest`）、`Pull` 確認按鈕。
        - 進度顯示：Modal 內以逐行串流方式顯示每個 Layer 的拉取狀態（SSE）。
        - 完成後自動關閉 Modal 並刷新 Images 統計卡片。
    - **Create Volume**:
        - 入口：`Create Volume` 按鈕，點擊後展開 Modal。
        - Modal 欄位：`Volume Name`（必填）、`Driver`（選填，預設 `local`）。
        - 點擊 `Create` 後呼叫 API，成功後關閉 Modal 並刷新 Volumes 統計卡片。

### 3. View: Containers
- **Data Table Columns**: 
    - `Name`, `Image`, `Status`, `CPU %`, `Memory %`, `Ports`, `Uptime`。
- **Action Buttons (Hover State)**:
    - 操作項: `Start`, `Stop`, `Restart`, `Logs`, `Remove`。
- **List Filters**: 
    - Options: `All`, `Running`, `Stopped`。

### 4. View: Images
- **Image List Display**: 
    - 展示完整 12 張鏡像卡片/列表，超過用頁籤顯示。
    - Data Points: `Tag`, `Image ID`, `Size`, `Created`, `In Use Status`。
- **Action Buttons (Hover State)**:
    - 操作項: `Run` (啟動新容器), `Inspect` (查看 JSON), `Remove` (刪除)。

### 5. View: Logs

Logs 頁面分為兩個 Tab，設計稿見 `ui/design/06-logs.html`。

#### 5.1 Container Logs Tab

| 元件 | 說明 |
| :--- | :--- |
| Container 下拉 | 列出所有容器（名稱 + 狀態），切換後重新建立 SSE 連線 |
| Keyword 過濾 | 前端即時過濾，不重新請求 |
| Streaming 指示燈 | 綠色脈衝，連線中斷轉為灰色 |
| Auto-scroll 開關 | 開啟時每行新日誌後自動捲至底部 |
| Clear 按鈕 | 清空前端 log buffer |
| Export 按鈕 | 將目前顯示的行數匯出為 `.txt` |
| Log 顯示區 | 終端機風格；OUT 標記綠色，ERR 標記紅色；每行含時間戳 |
| Status Bar | 顯示總行數、容器名稱、最後更新時間 |

資料來源：SSE `/api/containers/:id/logs`，SSE payload 格式 `{ line: string, streamType: 'out' | 'err' }`。

#### 5.2 App Logs Tab

| 元件 | 說明 |
| :--- | :--- |
| Level 分頁 | All / Info / Error，切換後重置分頁並重新請求 |
| Date Picker | 選擇日期，預設今天；切換後重置分頁並重新請求 |
| Keyword 搜尋 | 後端過濾，搜尋 action / target_id / message 欄位 |
| Summary Cards | 今日總數、Info 數、Error 數、選中日期 |
| 資料表格 | 欄位：Time / Level Badge / Action / Target / Message |
| 分頁 | 每頁 20 筆，顯示總筆數與頁數 |

資料來源：REST GET `/api/logs/app?date=YYYY-MM-DD&level=all|info|error&search=&page=1&limit=20`。

### 4.1 API 端點設計 (Endpoint Design)

#### 系統狀態
| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| GET | `/api/docker/status` | 檢查 Docker Daemon 連線狀態 | N/A |
| GET | `/api/overview/stats` | 獲取總覽統計 (Running / Stopped / Images / Volumes 數量) | N/A |
| GET | `/api/host/resources` | 主機 CPU、記憶體、磁碟使用率（SSE 串流，每 3 秒推送） | N/A |
| GET | `/api/network/monitor` | 主機網路即時 Upload / Download 速率（SSE 串流） | N/A |

#### 容器管理
| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| GET | `/api/containers` | 獲取所有容器清單（含即時 CPU / Memory 指標） | N/A |
| POST | `/api/container/:id/action` | 執行容器生命週期指令 | `{ "action": "start\|stop\|restart\|pause" }` |
| DELETE | `/api/container/:id` | 強制刪除指定容器 | N/A |
| GET | `/api/container/:id/logs` | 串流輸出容器日誌（SSE） | N/A |
| WebSocket | `/api/container/:id/exec` | 建立互動式終端連線（xterm.js ↔ Dockerode Exec Stream） | N/A |

#### 映像檔管理
| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| GET | `/api/images` | 獲取本地映像檔清單 | N/A |
| GET | `/api/images/:id/inspect` | 查看映像檔完整 JSON 詳情 | N/A |
| POST | `/api/images/:id/run` | 從映像檔啟動新容器 | `{ "name": string, "ports": Record<string, string> }` |
| DELETE | `/api/images/:id` | 刪除指定映像檔 | N/A |
| DELETE | `/api/images/prune` | 清理所有虛懸映像檔 (Dangling Images) | N/A |
| GET | `/api/images/pull` | 拉取指定映像檔並以 SSE 串流回傳進度 | Query: `?image=nginx:latest` |

#### Volume 管理
| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| GET | `/api/volumes` | 獲取所有 Volume 清單 | N/A |
| POST | `/api/volumes` | 建立新 Volume | `{ "name": string, "driver"?: string }` |
| DELETE | `/api/volumes/:name` | 刪除指定 Volume | N/A |

#### Network 管理
| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| GET | `/api/networks` | 獲取所有 Network 清單 | N/A |
| DELETE | `/api/networks/:id` | 刪除指定 Network | N/A |

#### App 操作日誌
| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| GET | `/api/logs/app` | 讀取應用程式操作日誌，支援日期/等級/關鍵字篩選與分頁 | Query: `?date&level&search&page&limit` |

---

### 4.2 資料模型 (Data Model)

**Container:**
```typescript
interface Container {
  id: string;
  name: string;
  image: string;
  state: 'running' | 'exited' | 'paused' | 'restarting';
  status: string;       // 易讀的時間描述，例如 "Up 3 hours"
  ports: string[];
  cpu_percent: number;  // 即時 CPU 使用率 (%)
  memory_percent: number; // 即時記憶體使用率 (%)
  uptime: string;       // 容器啟動至今的時間描述
}
```

**Image:**
```typescript
interface DockerImage {
  id: string;
  tags: string[];       // RepoTags，例如 ["nginx:latest"]
  size: number;         // 壓縮後大小 (bytes)
  created: string;      // ISO 8601 時間戳
  in_use: boolean;      // 是否有容器正在使用此映像檔
}
```

**Volume:**
```typescript
interface DockerVolume {
  name: string;
  driver: string;
  mountpoint: string;
  created: string;      // ISO 8601 時間戳
  in_use: boolean;      // 是否掛載於運行中的容器
}
```

**Network:**
```typescript
interface DockerNetwork {
  id: string;
  name: string;
  driver: string;       // bridge | host | overlay | none
  scope: string;        // local | swarm
  containers: string[]; // 連接的容器名稱清單
  created: string;      // ISO 8601 時間戳
}
```

**OverviewStats:**
```typescript
interface OverviewStats {
  running: number;
  stopped: number;
  images: number;
  volumes: number;
}
```

**HostResources:**
```typescript
interface HostResources {
  cpu_percent: number;
  memory_used: number;   // bytes
  memory_total: number;  // bytes
  disk_used: number;     // bytes
  disk_total: number;    // bytes
}
```

**NetworkMonitor:**
```typescript
interface NetworkMonitor {
  upload_rate: number;   // bytes/s
  download_rate: number; // bytes/s
}
```

**LogEntry（本地應用日誌，對應 3.1 即時日誌規格）：**
```typescript
type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  level: LogLevel;
  timestamp: string;    // ISO 8601 時間戳
  action: string;       // 觸發動作，例如 "container.start" | "image.remove"
  target_id: string;    // 操作對象的 ID 或名稱
  message: string;
}
// 儲存路徑：D/docker-tool/log/<level>/<YYYY-MM-DD>.log
```

**PullProgress（Pull Image 串流進度，對應 SSE 每則推送）：**
```typescript
interface PullProgress {
  status: string;          // 例如 "Pulling from library/nginx" | "Pull complete"
  id?: string;             // Layer ID，例如 "a3ed95caeb02"
  progressDetail?: {
    current?: number;      // 已下載 bytes
    total?: number;        // 總 bytes
  };
  progress?: string;       // 人類可讀的進度條字串，例如 "[=====>  ] 12MB/50MB"
  error?: string;          // 若拉取失敗時帶有錯誤訊息
}
```

---

## 5. 專案結構 (Project Structure)

> 以 Nuxt 3 慣例為基礎，所有路徑相對於專案根目錄 `/docker-tool/`。

```
docker-tool/
│
├── docs/                            # 設計文件
│   └── SDD.md
│
├── log/                             # 應用日誌（執行時自動建立）
│   ├── info/YYYY-MM-DD.log
│   ├── warn/YYYY-MM-DD.log
│   ├── error/YYYY-MM-DD.log
│   └── debug/YYYY-MM-DD.log
│
├── types/
│   └── index.ts                     # 所有共用 TypeScript 介面
│
├── layouts/
│   └── default.vue                  # 主佈局：Sidebar + 主內容區
│
├── pages/
│   ├── index.vue                    # Overview 儀表板
│   ├── containers.vue               # 容器管理
│   ├── images.vue                   # 映像檔管理
│   ├── volumes.vue                  # Volume 管理
│   └── networks.vue                 # Network 管理
│
├── components/
│   ├── AppSidebar.vue               # 側邊欄（Docker 狀態燈 + 導航）
│   ├── LogModal.vue                 # 容器 Log SSE 串流彈窗
│   ├── ContainerTerminal.vue        # xterm.js WebSocket 互動終端
│   └── overview/
│       ├── StatCard.vue             # 統計卡片（含進度條 / 趨勢）
│       ├── HostResourcesPanel.vue   # CPU / 記憶體 / 磁碟即時面板
│       ├── NetworkMonitorPanel.vue  # 網路上下行速率面板
│       └── ActiveContainersPanel.vue # 活躍容器快速列表
│
├── stores/                          # Pinia 狀態管理
│   ├── containers.ts
│   ├── images.ts
│   ├── volumes.ts
│   └── networks.ts
│
├── server/
│   ├── utils/
│   │   ├── docker.ts                # Dockerode 單例 + stats 計算工具
│   │   └── logger.ts                # 寫入 log/<level>/YYYY-MM-DD.log
│   └── api/
│       ├── docker/
│       │   └── status.get.ts        # GET  /api/docker/status
│       ├── overview/
│       │   └── stats.get.ts         # GET  /api/overview/stats
│       ├── host/
│       │   └── resources.get.ts     # GET  /api/host/resources  (SSE)
│       ├── network/
│       │   └── monitor.get.ts       # GET  /api/network/monitor  (SSE)
│       ├── containers/
│       │   ├── index.get.ts         # GET  /api/containers
│       │   ├── [id].delete.ts       # DELETE /api/containers/:id
│       │   └── [id]/
│       │       ├── action.post.ts   # POST /api/containers/:id/action
│       │       ├── logs.get.ts      # GET  /api/containers/:id/logs  (SSE)
│       │       └── exec.ts          # WS   /api/containers/:id/exec
│       ├── images/
│       │   ├── index.get.ts         # GET  /api/images
│       │   ├── pull.get.ts          # GET  /api/images/pull?image=  (SSE) ★新增
│       │   ├── prune.delete.ts      # DELETE /api/images/prune
│       │   ├── [id].delete.ts       # DELETE /api/images/:id
│       │   └── [id]/
│       │       ├── inspect.get.ts   # GET  /api/images/:id/inspect
│       │       └── run.post.ts      # POST /api/images/:id/run
│       ├── volumes/
│       │   ├── index.get.ts         # GET  /api/volumes
│       │   ├── index.post.ts        # POST /api/volumes            ★新增
│       │   └── [name].delete.ts     # DELETE /api/volumes/:name
│       └── networks/
│           ├── index.get.ts         # GET  /api/networks
│           └── [id].delete.ts       # DELETE /api/networks/:id
│
├── app.vue
├── nuxt.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── .nvmrc                           # 鎖定 Node.js >= 22
└── .gitignore
```

### 5.1 關鍵設計決策
| 項目 | 決策 | 原因 |
| :--- | :--- | :--- |
| API 通訊 | REST + SSE + WebSocket | REST 處理 CRUD；SSE 推送單向串流（logs / stats / pull progress）；WS 處理雙向互動終端 |
| 日誌分層 | `log/<level>/YYYY-MM-DD.log` | 依嚴重程度分類，方便按日期 rotate 或查詢 |
| Docker 連線 | Unix Socket `/var/run/docker.sock` | 本地環境最低延遲，無需 TCP 端口暴露 |
| Node.js 版本 | `>= 20`（建議 22） | Nuxt 3.11 / Nitro 2 最低需求為 Node 20 |

---

## 6. 測試規格 (Testing Specification)

### 6.1 測試框架

| 範疇 | 工具 |
| :--- | :--- |
| 元件測試 (Component Tests) | `@nuxt/test-utils` + `happy-dom` |
| Server API 單元測試 | `vitest` + mocked Dockerode |
| 跳過測試 | SSE 串流處理器、WebSocket exec 處理器 |

### 6.2 套件需求

```json
"devDependencies": {
  "@nuxt/test-utils": "^3.15.0",
  "happy-dom": "^13.0.0",
  "vitest": "^3.2.0"
}
```

測試腳本：
```json
"scripts": {
  "test": "vitest run",
  "test:server": "vitest run tests/server",
  "test:components": "vitest run tests/components"
}
```

### 6.3 測試檔案結構

```
tests/
├── server/
│   ├── setup.ts                    # Nitro 全域 mock 設定
│   ├── docker-status.test.ts
│   ├── overview-stats.test.ts
│   ├── containers-index.test.ts
│   ├── containers-action.test.ts
│   ├── containers-delete.test.ts
│   ├── images-index.test.ts
│   ├── images-delete.test.ts
│   ├── images-prune.test.ts
│   ├── volumes-index.test.ts
│   ├── volumes-post.test.ts
│   ├── volumes-delete.test.ts
│   ├── networks-index.test.ts
│   └── networks-delete.test.ts
└── components/
    ├── StatCard.test.ts
    ├── AppSidebar.test.ts
    ├── LogModal.test.ts
    ├── HostResourcesPanel.test.ts
    └── ActiveContainersPanel.test.ts
```

### 6.4 測試設定

`vitest.config.ts` 使用 `defineVitestConfig` 搭配 `environmentMatchGlobs`：
- `tests/components/**` → `nuxt` 環境（happy-dom）
- `tests/server/**` → `node` 環境（預設）

`tests/server/setup.ts` 設定 Nitro 全域替代品：`defineEventHandler`、`createError`、`getRouterParam`（vi.fn）、`readBody`（vi.fn）、`setHeader`（vi.fn）、`getQuery`（vi.fn）、`useRuntimeConfig`（vi.fn）。

### 6.5 Server API 測試原則

1. 每個測試檔對應一個 handler 檔案
2. 使用 `vi.mock('../../server/utils/docker', ...)` mock Dockerode
3. 使用 `vi.mock('../../server/utils/logger', ...)` 抑制日誌寫入
4. 透過 `(globalThis as any).getRouterParam.mockReturnValue(...)` 設定路由參數
5. 透過 `(globalThis as any).readBody.mockResolvedValue(...)` 設定請求內容

### 6.6 元件測試原則

1. 使用 `mountSuspended` 掛載含 `async setup` 的元件
2. 使用 `mockNuxtImport` mock `useFetch`、`$fetch` 等 Nuxt 組合式函數
3. EventSource 在 happy-dom 環境以 stub 代替
4. 驗證 DOM 渲染結果，不驗證實作細節

