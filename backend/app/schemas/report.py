from pydantic import BaseModel, ConfigDict
from typing import List


class StatusStat(BaseModel):
    count: int
    percentage: float

    model_config = ConfigDict(from_attributes=True)


class GenreStat(BaseModel):
    genre: str
    count: int
    percentage: float
    total_pages: int

    model_config = ConfigDict(from_attributes=True)


class StatsResponse(BaseModel):
    total_books: int
    total_pages_read: int
    total_quotes: int
    total_sessions: int
    books_by_status: dict
    books_by_genre: List[GenreStat]
    average_rating: float
    wishlist_count: int

    model_config = ConfigDict(from_attributes=True)
