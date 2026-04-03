from app.schemas.review import BaseReviewResponse, ReviewResult
from app.services.dify_client import DifyClient


def _parse_result(raw: dict) -> ReviewResult:
    workflow_status = raw.get("data", {}).get("status") or raw.get("status")
    if workflow_status in {"failed", "error"}:
        err = raw.get("data", {}).get("error") or raw.get("message") or "Dify workflow failed"
        raise ValueError(str(err))

    outputs = raw.get("data", {}).get("outputs") or raw.get("outputs") or {}
    if not outputs:
        raise ValueError(f"Dify outputs empty: {raw}")
    return ReviewResult(
        score=int(outputs.get("score", 85)),
        summary=outputs.get("summary", "审查完成"),
        risks=outputs.get("risks", []),
    )


class ReviewService:
    def __init__(self, dify_client: DifyClient) -> None:
        self.dify_client = dify_client

    async def review_texts(self, industry: str, texts: list[str], custom_rule: str | None) -> BaseReviewResponse:
        results: list[ReviewResult] = []
        for item in texts:
            raw = await self.dify_client.run_text_review(industry=industry, text=item, custom_rule=custom_rule)
            results.append(_parse_result(raw))
        return BaseReviewResponse(status="ok", message="文本审查完成", results=results)

    async def review_image(
        self,
        industry: str,
        image_bytes: bytes,
        filename: str,
        content_type: str,
        custom_rule: str | None,
    ) -> BaseReviewResponse:
        raw = await self.dify_client.run_image_review(
            industry=industry,
            image_bytes=image_bytes,
            filename=filename,
            content_type=content_type,
            custom_rule=custom_rule,
        )
        return BaseReviewResponse(status="ok", message="图片审查完成", results=[_parse_result(raw)])

    async def review_doc(self) -> BaseReviewResponse:
        return BaseReviewResponse(status="developing", message="文档审查开发中，敬请期待", results=[])

    async def review_font(self) -> BaseReviewResponse:
        return BaseReviewResponse(status="developing", message="字体审查开发中，敬请期待", results=[])
