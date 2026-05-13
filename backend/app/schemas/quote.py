from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class QuoteBase(BaseModel):
    text: str
    page_number: Optional[int] = None
    context: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class QuoteCreate(QuoteBase):
    pass


class QuoteUpdate(BaseModel):
    text: Optional[str] = None
    page_number: Optional[int] = None
    context: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class QuoteResponse(QuoteBase):
    id: int
    book_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
