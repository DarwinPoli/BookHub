from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, Literal, List
from datetime import date, datetime

from app.schemas.recent_log import RecentLog


class BookBase(BaseModel):
    title: str = Field(..., max_length=300)
    author: str = Field(..., max_length=200)
    genre: Optional[str] = Field(default=None, max_length=100)
    total_pages: int = Field(..., gt=0)
    cover_url: Optional[str] = None
    status: Literal['reading', 'finished', 'abandoned', 'pending'] = 'pending'
    start_date: Optional[date] = None
    finish_date: Optional[date] = None

    model_config = ConfigDict(from_attributes=True)


class BookCreate(BookBase):
    pass


class BookUpdate(BaseModel):
    title: Optional[str] = Field(default=None, max_length=300)
    author: Optional[str] = Field(default=None, max_length=200)
    genre: Optional[str] = Field(default=None, max_length=100)
    total_pages: Optional[int] = Field(default=None, gt=0)
    cover_url: Optional[str] = None
    status: Optional[Literal['reading', 'finished', 'abandoned', 'pending']] = None
    start_date: Optional[date] = None
    finish_date: Optional[date] = None

    model_config = ConfigDict(from_attributes=True)


class BookStatusUpdate(BaseModel):
    status: Literal['reading', 'finished', 'abandoned', 'pending']

    model_config = ConfigDict(from_attributes=True)


class BookResponse(BookBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BookDetailResponse(BookResponse):
    pages_read_total: int
    percentage_completed: float
    total_sessions: int
    total_quotes: int
    has_review: bool
    recent_logs: List['RecentLog']

    model_config = ConfigDict(from_attributes=True)

