# 智能广告审查 V1.0

方案 A（Monorepo）目录已搭建完成，前后端同仓：

## 项目结构

- `frontend/` React + Vite 前端
  - `src/pages/AdReviewPage.jsx` 主页
  - `src/services/reviewApi.js` 审查 API 封装
  - `src/components/FeatureBadge.jsx` 开发中标识
  - `src/constants/reviewTabs.js` 选项配置（文档/字体为开发中）
- `backend/` FastAPI 后端
  - `app/main.py` 启动入口
  - `app/api/v1/review.py` 审查接口
  - `app/services/dify_client.py` Dify 调用封装
  - `app/services/review_service.py` 业务编排
  - `app/schemas/review.py` 请求响应模型
  - `.env.example` 环境变量模板

## 关键规则已落地

1. 文档审查、字体审查接口返回 `developing`，前端显示 `开发中`。  
2. 图片审查仅上传图片，不要求广告文案文本。  
3. Dify 密钥仅在后端环境变量中配置，前端不暴露。

## 启动方式

### 1) 启动后端

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

### 2) 启动前端

```bash
cd frontend
npm install
npm run dev
```

## Dify 配置

编辑 `backend/.env`：

- `DIFY_API_BASE=https://api.dify.ai/v1`
- `DIFY_API_KEY=你的真实密钥`
- `DIFY_WORKFLOW_ID=你的工作流ID（如有）`
- `DIFY_TIMEOUT_SECONDS=180`（复杂工作流建议 >= 180）

前端可选配置（`frontend/.env`）：
- `VITE_BACKEND_API_BASE=http://127.0.0.1:8000/api/v1`

> 安全提示：你在聊天中贴出的 key 建议立刻在 Dify 控制台轮换。
