from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# 始终从本仓库 backend/.env 加载，避免 uvicorn 工作目录不在 backend 时读不到 DIFY_API_KEY
_BACKEND_ROOT = Path(__file__).resolve().parents[2]
_ENV_FILE = _BACKEND_ROOT / ".env"


class Settings(BaseSettings):
    app_name: str = "ad-review-backend"
    app_env: str = "dev"
    app_port: int = 8000

    dify_api_base: str = "https://api.dify.ai/v1"
    dify_api_key: str = ""
    dify_workflow_id: str = ""
    dify_timeout_seconds: int = 180

    frontend_origin: str = "http://localhost:5173"

    model_config = SettingsConfigDict(
        env_file=_ENV_FILE,
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


settings = Settings()
