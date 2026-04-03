from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.schemas.review import (
    BaseReviewResponse,
    ReviewTaskCreateResponse,
    ReviewTaskStatusResponse,
    TextReviewRequest,
)
from app.services.dify_client import DifyClient
from app.services.review_service import ReviewService
from app.services.review_task_manager import ReviewTaskManager

router = APIRouter(prefix="/review", tags=["review"])

dify_client = DifyClient()
service = ReviewService(dify_client)
task_manager = ReviewTaskManager(service)


@router.post("/text", response_model=BaseReviewResponse)
async def review_text(payload: TextReviewRequest) -> BaseReviewResponse:
    texts = [t for t in payload.texts if t.strip()]
    return await service.review_texts(industry=payload.industry, texts=texts, custom_rule=payload.custom_rule)


@router.post("/image", response_model=BaseReviewResponse)
async def review_image(
    industry: str = Form(...),
    custom_rule: str = Form(default=""),
    image: UploadFile = File(...),
) -> BaseReviewResponse:
    # Important product rule: image review needs image only, no ad-copy text required.
    image_bytes = await image.read()
    return await service.review_image(
        industry=industry,
        image_bytes=image_bytes,
        filename=image.filename or "image",
        content_type=image.content_type or "application/octet-stream",
        custom_rule=custom_rule or None,
    )


@router.post("/doc", response_model=BaseReviewResponse)
async def review_doc() -> BaseReviewResponse:
    return await service.review_doc()


@router.post("/font", response_model=BaseReviewResponse)
async def review_font() -> BaseReviewResponse:
    return await service.review_font()


@router.post("/tasks/text", response_model=ReviewTaskCreateResponse)
async def create_text_task(payload: TextReviewRequest) -> ReviewTaskCreateResponse:
    texts = [t for t in payload.texts if t.strip()]
    task_id = task_manager.create_text_task(industry=payload.industry, texts=texts, custom_rule=payload.custom_rule)
    return ReviewTaskCreateResponse(
        task_id=task_id,
        task_type="text",
        status="pending",
        poll_url=f"/api/v1/review/tasks/{task_id}",
    )


@router.post("/tasks/image", response_model=ReviewTaskCreateResponse)
async def create_image_task(
    industry: str = Form(...),
    custom_rule: str = Form(default=""),
    image: UploadFile = File(...),
) -> ReviewTaskCreateResponse:
    image_bytes = await image.read()
    task_id = task_manager.create_image_task(
        industry=industry,
        image_bytes=image_bytes,
        filename=image.filename or "image",
        content_type=image.content_type or "application/octet-stream",
        custom_rule=custom_rule or None,
    )
    return ReviewTaskCreateResponse(
        task_id=task_id,
        task_type="image",
        status="pending",
        poll_url=f"/api/v1/review/tasks/{task_id}",
    )


@router.get("/tasks/{task_id}", response_model=ReviewTaskStatusResponse)
async def get_task_status(task_id: str) -> ReviewTaskStatusResponse:
    task = task_manager.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task
