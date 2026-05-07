# Local Docker PWA Manager

## 前言

本專案是以 SDD（軟體設計文件）為核心驅動力所建立起來的。開發前先撰寫完整的設計規格，再依規格實作，確保每一行程式碼都有明確的設計依據。

專案提供一個輕量化的 Web 介面，讓開發者能在本機瀏覽器中直觀地查看與操作 Docker 資源，包含容器、映像檔、Volume、Network 以及日誌，無需依賴沉重的桌面應用程式。

---

## 如何開始

**前置條件：確認本機 Docker Desktop 已啟動**，應用程式需要透過 Docker Socket 與 Docker Daemon 通訊。

```bash
# 1. 切換到指定的 Node.js 版本
nvm use 22.22.1

# 2. 安裝相依套件
npm i

# 3. 啟動開發伺服器
npm run dev
```

開發伺服器啟動後，於瀏覽器開啟 `http://localhost:3000` 即可使用。

---

## 說明

### 1. SDD 在這份專案的角色

`docs/SDD.md` 是本專案唯一的規格來源（Single Source of Truth）。它定義了：

- 技術棧選型與版本（Nuxt 3、Dockerode、Pinia 等）
- 每個頁面的 UI 元件與互動行為
- 所有 API 端點的 Method、路徑、Payload 與回傳格式
- TypeScript 資料介面（Container、Image、Volume 等）
- 專案目錄結構
- 測試規格

實作時不憑空設計，一律以 SDD 為準。

### 2. `ui/design/` 下的檔案是什麼

`ui/design/` 存放所有頁面的**靜態 HTML 設計稿**，是實作 UI 元件前的視覺參考：

| 檔案 | 對應頁面 |
| :--- | :--- |
| `01-overview.html` | Overview 儀表板 |
| `02-containers.html` | 容器管理 |
| `03-images.html` | 映像檔管理 |
| `04-volumes.html` | Volume 管理 |
| `05-networks.html` | Network 管理 |
| `06-logs.html` | 日誌頁面 |
| `shared.css` | 共用樣式 |

這些 HTML 檔案定義了 Layout、顏色、間距與文字，實作每個元件前直接讀取對應的設計稿，再開始寫 Vue 元件。

### 3. Container 和 Image 是什麼

**Image（映像檔）** 是一個唯讀的靜態模板，包含應用程式執行所需的程式碼、函式庫與設定。可以把它想像成一個「食譜」，本身不會執行任何事。

**Container（容器）** 是由 Image 啟動後產生的執行實例。同一個 Image 可以同時啟動多個 Container，每個 Container 有自己獨立的狀態（Running、Stopped、Paused 等）。可以把它想像成根據「食譜」做出來的一道「料理」。

本專案在 Containers 頁面可以查看所有容器的狀態、CPU/Memory 使用率，並執行 Start、Stop、Restart、Remove 等生命週期操作。

### 4. Volumes 是什麼

**Volume（數據卷）** 是 Docker 提供的持久化儲存機制。容器本身是無狀態的，一旦刪除容器，容器內的資料也會消失。Volume 解決這個問題：將資料儲存在宿主機的特定目錄，掛載到容器內，即使容器被刪除，資料仍然保留。

常見的使用場景：資料庫資料、上傳的檔案、設定檔等需要持久保存的內容。

### 5. Network 是什麼

**Network（網路）** 控制容器之間以及容器與外部世界的通訊方式。每個 Docker Network 有不同的 Driver：

- `bridge`：預設模式，同一個 bridge network 下的容器可以互相通訊
- `host`：容器直接使用宿主機的網路，無隔離
- `overlay`：用於跨主機的 Swarm 叢集通訊
- `none`：完全隔離，沒有網路

本專案在 Networks 頁面可以查看所有網路配置，包含連接的容器清單。

### 6. Container Logs 和 App Logs 分別是什麼

這是本專案 Logs 頁面的兩個 Tab，來源與用途完全不同：

**Container Logs（容器日誌）**
- **來源**：由 Docker Daemon 收集，是容器內的應用程式輸出到 `stdout` / `stderr` 的內容
- **用途**：除錯容器內部程式的執行狀況，例如 Nginx access log、資料庫錯誤訊息
- **顯示方式**：透過 SSE 串流即時推送，`OUT`（stdout）標記綠色，`ERR`（stderr）標記紅色
- **資料來源**：`GET /api/containers/:id/logs`

**App Logs（應用日誌）**
- **來源**：本專案的 Nitro 後端伺服器自行寫入，記錄使用者在這個管理工具上的操作行為
- **用途**：追蹤「誰在什麼時候對哪個資源做了什麼操作」，例如新增 Container、刪除 Image、啟動/暫停 Container
- **儲存位置**：`log/<level>/YYYY-MM-DD.log`（依嚴重程度分層：`info`、`warn`、`error`、`debug`）
- **資料來源**：`GET /api/logs/app?date=&level=&search=&page=&limit=`
