from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class RecentLog(BaseModel):
    id: int
    log_date: date
    pages_read: int
    session_note: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
