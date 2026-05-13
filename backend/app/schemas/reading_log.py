from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import date, datetime


class ReadingLogBase(BaseModel):
    log_date: date
    pages_read: int
    session_note: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class ReadingLogCreate(ReadingLogBase):
    pass


class ReadingLogUpdate(BaseModel):
    log_date: Optional[date] = None
    pages_read: Optional[int] = None
    session_note: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class ReadingLogResponse(ReadingLogBase):
    id: int
    book_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
