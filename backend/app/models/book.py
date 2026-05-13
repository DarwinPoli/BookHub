from sqlalchemy import Column, Integer, String, Text, Date, DateTime, ForeignKey, Index, event
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(300), nullable=False)
    author = Column(String(200), nullable=False)
    genre = Column(String(100))
    total_pages = Column(Integer, nullable=False)
    cover_url = Column(Text)
    status = Column(String(50), default="pending")
    start_date = Column(Date)
    finish_date = Column(Date)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    reading_logs = relationship(
        "ReadingLog", back_populates="book", cascade="all, delete-orphan"
    )
    quotes = relationship(
        "Quote", back_populates="book", cascade="all, delete-orphan"
    )
    review = relationship(
        "Review", back_populates="book", cascade="all, delete-orphan", uselist=False
    )

    __table_args__ = (
        Index("idx_book_status", "status"),
        Index("idx_book_genre", "genre"),
    )
