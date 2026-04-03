import pytest

from app.services.review_service import ReviewService


class FakeDifyClient:
    async def run_text_review(self, industry, text, custom_rule):
        return {"outputs": {"score": 88, "summary": f"{industry}:{text}", "risks": []}}

    async def run_image_review(self, industry, image_bytes, filename, content_type, custom_rule):
        return {"outputs": {"score": 91, "summary": f"{industry}:{filename}", "risks": []}}


@pytest.mark.asyncio
async def test_doc_and_font_are_developing():
    service = ReviewService(FakeDifyClient())
    doc = await service.review_doc()
    font = await service.review_font()
    assert doc.status == "developing"
    assert font.status == "developing"


@pytest.mark.asyncio
async def test_image_review_returns_ok():
    service = ReviewService(FakeDifyClient())
    resp = await service.review_image(
        industry="ecommerce",
        image_bytes=b"123",
        filename="a.png",
        content_type="image/png",
        custom_rule=None,
    )
    assert resp.status == "ok"
    assert len(resp.results) == 1
