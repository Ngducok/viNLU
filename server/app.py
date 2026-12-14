import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel, Field

from nlu import Model, split


class Utf8(JSONResponse):
    media_type = "application/json; charset=utf-8"


HERE = Path(__file__).resolve().parent
model = Model(os.environ.get("NLU_MODEL", HERE.parent / "public" / "model"))
app = FastAPI(
    title="ViNLU API",
    version="1.0.0",
    description="BiLSTM joint intent + slot cho tiếng Việt (MASSIVE vi-VN)",
    default_response_class=Utf8,
)


class Ask(BaseModel):
    text: str = Field(min_length=1, max_length=500, examples=["đặt báo thức lúc 6 giờ sáng mai"])
    top: int = Field(3, ge=1, le=10)


@app.get("/", include_in_schema=False)
def root():
    return RedirectResponse("/docs")


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/info")
def info():
    meta = model.meta
    return {
        "model": "BiLSTM joint v2, seed 42",
        "intents": len(meta["intents"]),
        "tags": len(meta["tags"]),
        "vocab": len(meta["vocab"]),
        "layers": meta["layers"],
        "hidden": meta["hidden"],
        "test": meta["test"],
    }


@app.post("/predict")
def predict(ask: Ask):
    if not split(ask.text):
        raise HTTPException(422, "Câu chỉ có khoảng trắng")
    return model.predict(ask.text, ask.top)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host=os.environ.get("HOST", "127.0.0.1"), port=int(os.environ.get("PORT", "8000")))
