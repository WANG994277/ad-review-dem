import asyncio
import json
import time
import uuid
from dataclasses import dataclass
from pathlib import Path

from app.schemas.review import BaseReviewResponse, ReviewTaskStatusResponse, TaskStatus, TaskType
from app.services.review_service import ReviewService


@dataclass
class ReviewTask:
    task_id: str
    task_type: TaskType
    status: TaskStatus
    result: BaseReviewResponse | None = None
    error: str | None = None


class ReviewTaskManager:
    def __init__(self, review_service: ReviewService) -> None:
        self.review_service = review_service
        self._tasks: dict[str, ReviewTask] = {}

    def get_task(self, task_id: str) -> ReviewTaskStatusResponse | None:
        task = self._tasks.get(task_id)
        if not task:
            return None
        return ReviewTaskStatusResponse(
            task_id=task.task_id,
            task_type=task.task_type,
            status=task.status,
            result=task.result,
            error=task.error,
        )

    def create_text_task(self, industry: str, texts: list[str], custom_rule: str | None) -> str:
        task_id = str(uuid.uuid4())
        self._tasks[task_id] = ReviewTask(task_id=task_id, task_type="text", status="pending")
        asyncio.create_task(self._run_text_task(task_id, industry, texts, custom_rule))
        return task_id

    def create_image_task(
        self,
        industry: str,
        image_bytes: bytes,
        filename: str,
        content_type: str,
        custom_rule: str | None,
    ) -> str:
        task_id = str(uuid.uuid4())
        self._tasks[task_id] = ReviewTask(task_id=task_id, task_type="image", status="pending")
        asyncio.create_task(
            self._run_image_task(task_id, industry, image_bytes, filename, content_type, custom_rule)
        )
        return task_id

    async def _run_text_task(self, task_id: str, industry: str, texts: list[str], custom_rule: str | None) -> None:
        task = self._tasks[task_id]
        task.status = "running"
        try:
            task.result = await self.review_service.review_texts(industry=industry, texts=texts, custom_rule=custom_rule)
            task.status = "succeeded"
        except Exception as exc:  # noqa: BLE001
            task.status = "failed"
            task.error = str(exc) or repr(exc)

    async def _run_image_task(
        self,
        task_id: str,
        industry: str,
        image_bytes: bytes,
        filename: str,
        content_type: str,
        custom_rule: str | None,
    ) -> None:
        task = self._tasks[task_id]
        task.status = "running"
        # region agent log
        self._debug_log(
            hypothesis_id="H5",
            location="review_task_manager.py:_run_image_task:start",
            message="Image task started",
            data={
                "task_id": task_id,
                "industry": industry,
                "filename": filename,
                "content_type": content_type,
                "image_size": len(image_bytes),
            },
        )
        # endregion
        try:
            task.result = await self.review_service.review_image(
                industry=industry,
                image_bytes=image_bytes,
                filename=filename,
                content_type=content_type,
                custom_rule=custom_rule,
            )
            task.status = "succeeded"
            # region agent log
            self._debug_log(
                hypothesis_id="H5",
                location="review_task_manager.py:_run_image_task:success",
                message="Image task succeeded",
                data={"task_id": task_id},
            )
            # endregion
        except Exception as exc:  # noqa: BLE001
            task.status = "failed"
            task.error = str(exc) or repr(exc)
            # region agent log
            self._debug_log(
                hypothesis_id="H5",
                location="review_task_manager.py:_run_image_task:error",
                message="Image task failed",
                data={"task_id": task_id, "error_type": exc.__class__.__name__, "error": str(exc)},
            )
            # endregion

    def _debug_log(self, hypothesis_id: str, location: str, message: str, data: dict) -> None:
        entry = {
            "sessionId": "175022",
            "runId": "pre-fix",
            "hypothesisId": hypothesis_id,
            "location": location,
            "message": message,
            "data": data,
            "timestamp": int(time.time() * 1000),
        }
        path = Path(__file__).resolve().parents[3] / "debug-175022.log"
        try:
            with path.open("a", encoding="utf-8") as fp:
                fp.write(json.dumps(entry, ensure_ascii=False) + "\n")
        except Exception:
            pass
