from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.database import Base


class Wishlist(Base):
    __tablename__ = "wishlist"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(300), nullable=False)
    author = Column(String(200))
    priority = Column(String(20), default="medium")
    reason = Column(Text)
    source = Column(Text)
    added_at = Column(DateTime(timezone=True), server_default=func.now())
