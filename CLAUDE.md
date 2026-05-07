# CLAUDE.md — Local Docker PWA Manager

## Session 啟動流程

在開始任何實作任務前，必須依序完成以下步驟：

### Step 1：讀取 UI 設計稿

所有設計稿為靜態 HTML 檔案，存放於 `ui/design/`：

| 頁面 | 檔案路徑 |
| :--- | :--- |
| Overview | `ui/design/01-overview.html` |
| Containers | `ui/design/02-containers.html` |
| Images | `ui/design/03-images.html` |
| Volumes | `ui/design/04-volumes.html` |
| Networks | `ui/design/05-networks.html` |
| 共用樣式 | `ui/design/shared.css` |

實作每個 UI component 前，先讀取對應 HTML 檔案，再開始寫 code。

### Step 2：依規格實作

依 `docs/SDD.md` 的規格開始實作。

---

## 專案規格文件

主規格請參閱 [docs/SDD.md](docs/SDD.md)。
