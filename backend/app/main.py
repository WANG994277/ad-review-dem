import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.review import router as review_router
from app.core.config import settings

logger = logging.getLogger(__name__)

app = FastAPI(title=settings.app_name)


@app.on_event("startup")
async def _log_dify_config() -> None:
    if settings.dify_api_key:
        logger.info("Dify：已配置 API Key，审查将请求 Dify 工作流（前端不直连 Dify）")
    else:
        logger.warning("Dify：未配置 DIFY_API_KEY，将使用本地兜底，不会调用云端工作流")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(review_router, prefix="/api/v1")


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
