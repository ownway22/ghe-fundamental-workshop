# Project General Coding Guidelines
此文件定義了本專案的開發規範，GitHub Copilot 在生成程式碼時應嚴格遵守以下準則。

## 1. 代碼風格 (Code Style)
- **語義化 HTML**：必須使用 HTML5 語義化標籤（例如 `<header>`, `<main>`, `<section>`, `<article>`, `<nav>`, `<footer>`），以確保結構清晰及符合無障礙規範 (Accessibility)。
- **現代 JavaScript**：優先使用 ES6+ 語法。
    - 使用 `const` 或 `let`，禁止使用 `var`。
    - 優先使用箭頭函式 (Arrow Functions) 與模板字串 (Template Literals)。
    - 解構賦值 (Destructuring) 優於傳統索引存取。

## 2. 命名慣例 (Naming Conventions)
- **PascalCase**：用於組件名稱 (Component names)、介面 (Interfaces) 及型別別名 (Type aliases)。
- **camelCase**：用於變數 (Variables)、函式 (Functions) 及方法 (Methods)。
- **私有成員**：類別 (Class) 內的私有成員變數應以底線 `_` 為前綴（例如 `_internalState`）。
- **ALL_CAPS**：用於全域常數 (Constants)，並以底線分隔單字。

## 3. 代碼品質與邏輯 (Code Quality)
- **語意化命名**：變數與函式名稱應具備描述性，能清晰表達其意圖與用途（例如使用 `fetchUserTaskData` 而非 `getData`）。
- **複雜邏輯註釋**：對於演算法或複雜的業務邏輯，必須包含簡潔扼要的註釋。
- **錯誤處理 (Error Handling)**：
    - 使用者輸入：必須進行驗證與防呆處理（例如 Trim whitespace）。
    - API 呼叫：必須使用 `try-catch` 包裝 `async/await`，並定義明確的錯誤回饋。
- **安全性**：禁止將 API Keys 或連線字串寫死在程式碼中，應預留環境變數 (Environment Variables) 的存取介面。

## 4. 前端特定規範 (Frontend Specific)
- **響應式設計**：CSS 應採用行動優先 (Mobile-first) 策略，並使用 Flexbox 或 Grid 佈局。
- **關注點分離**：HTML (Markup)、CSS (Style) 與 JavaScript (Logic) 應盡可能拆分為獨立檔案。