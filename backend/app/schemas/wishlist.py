from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, Literal
from datetime import datetime


class WishlistBase(BaseModel):
    title: str = Field(..., max_length=300)
    author: Optional[str] = Field(default=None, max_length=200)
    priority: Literal['high', 'medium', 'low'] = 'medium'
    reason: Optional[str] = None
    source: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class WishlistCreate(WishlistBase):
    pass


class WishlistUpdate(BaseModel):
    title: Optional[str] = Field(default=None, max_length=300)
    author: Optional[str] = Field(default=None, max_length=200)
    priority: Optional[Literal['high', 'medium', 'low']] = None
    reason: Optional[str] = None
    source: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class WishlistResponse(WishlistBase):
    id: int
    added_at: datetime

    model_config = ConfigDict(from_attributes=True)
