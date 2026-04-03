from typing import Any, Literal

from pydantic import BaseModel, Field


class TextReviewRequest(BaseModel):
    industry: str
    texts: list[str] = Field(default_factory=list)
    custom_rule: str | None = None


class ImageReviewRequest(BaseModel):
    industry: str
    custom_rule: str | None = None


class ReviewResult(BaseModel):
    score: int = 100
    summary: str
    risks: list[dict[str, Any]] = Field(default_factory=list)


class BaseReviewResponse(BaseModel):
    status: Literal["ok", "developing"]
    message: str
    results: list[ReviewResult] = Field(default_factory=list)


TaskType = Literal["text", "image"]
TaskStatus = Literal["pending", "running", "succeeded", "failed"]


class ReviewTaskCreateResponse(BaseModel):
    task_id: str
    task_type: TaskType
    status: TaskStatus
    poll_url: str


class ReviewTaskStatusResponse(BaseModel):
    task_id: str
    task_type: TaskType
    status: TaskStatus
    result: BaseReviewResponse | None = None
    error: str | None = None
