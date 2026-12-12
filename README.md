# Social Library

把 IG、Threads 的收藏，變成自己的好吃好玩地圖。

手機優先：首頁是收藏連結清單；地圖為次要分頁。淺色 Siesta Tan 底＋頂部貼連結新增＋列上刪除。

## 本機執行

```bash
cd social-library
npm install
npm run dev
```

瀏覽器開啟終端機顯示的本機網址（預設 `http://localhost:5173`）。建議用手機寬度預覽。

## 技術

- Vite + React + TypeScript
- Leaflet / react-leaflet + Esri dark tiles（免 API key）
- Mock 收藏資料：`src/data/saves.ts`
