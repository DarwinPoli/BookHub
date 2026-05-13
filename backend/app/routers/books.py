from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import Optional, List
from datetime import date

from app.database import get_db
from app.models import Book, ReadingLog, Quote, Review
from app.schemas.book import BookCreate, BookUpdate, BookStatusUpdate, BookResponse, BookDetailResponse
from app.schemas.recent_log import RecentLog

router = APIRouter()


@router.get("/", response_model=List[BookResponse])
def list_books(
    status: Optional[str] = Query(default=None),
    genre: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db)
):
    query = db.query(Book)
    if status:
        query = query.filter(Book.status == status)
    if genre:
        query = query.filter(Book.genre == genre)
    if search:
        query = query.filter(
            or_(
                Book.title.ilike(f"%{search}%"),
                Book.author.ilike(f"%{search}%")
            )
        )
    return query.order_by(Book.created_at.desc()).all()


@router.post("/", response_model=BookResponse, status_code=status.HTTP_201_CREATED)
def create_book(book: BookCreate, db: Session = Depends(get_db)):
    db_book = Book(**book.model_dump())
    db.add(db_book)
    db.commit()
    db.refresh(db_book)
    return db_book


@router.get("/{book_id}", response_model=BookDetailResponse)
def get_book_detail(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    total_pages_read = (
        db.query(func.sum(ReadingLog.pages_read))
        .filter(ReadingLog.book_id == book.id)
        .scalar() or 0
    )
    total_sessions = (
        db.query(func.count(ReadingLog.id))
        .filter(ReadingLog.book_id == book.id)
        .scalar() or 0
    )
    percentage = (
        round(total_pages_read / book.total_pages * 100, 1)
        if book.total_pages > 0 else 0.0
    )
    total_quotes = (
        db.query(func.count(Quote.id))
        .filter(Quote.book_id == book.id)
        .scalar() or 0
    )
    has_review = (
        db.query(Review)
        .filter(Review.book_id == book.id)
        .first() is not None
    )

    recent_logs = (
        db.query(ReadingLog)
        .filter(ReadingLog.book_id == book.id)
        .order_by(ReadingLog.log_date.desc())
        .limit(5)
        .all()
    )

    return BookDetailResponse(
        **book.__dict__,
        pages_read_total=total_pages_read,
        percentage_completed=percentage,
        total_sessions=total_sessions,
        total_quotes=total_quotes,
        has_review=has_review,
        recent_logs=[RecentLog.model_validate(log) for log in recent_logs]
    )


@router.put("/{book_id}", response_model=BookResponse)
def update_book(book_id: int, book_update: BookUpdate, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    update_data = book_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(book, key, value)

    db.commit()
    db.refresh(book)
    return book


@router.delete("/{book_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")
    db.delete(book)
    db.commit()
    return None


@router.patch("/{book_id}/status", response_model=BookResponse)
def update_book_status(
    book_id: int,
    status_update: BookStatusUpdate,
    db: Session = Depends(get_db)
):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    book.status = status_update.status
    if status_update.status == 'finished' and not book.finish_date:
        book.finish_date = date.today()
    if status_update.status == 'reading' and not book.start_date:
        book.start_date = date.today()

    db.commit()
    db.refresh(book)
    return book
