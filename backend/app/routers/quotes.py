from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import Book, Quote
from app.schemas.quote import QuoteCreate, QuoteUpdate, QuoteResponse

router = APIRouter()


@router.get("/books/{book_id}/quotes", response_model=List[QuoteResponse])
def list_quotes(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    quotes = (
        db.query(Quote)
        .filter(Quote.book_id == book_id)
        .order_by(Quote.page_number.asc().nullslast())
        .all()
    )
    return quotes


@router.post("/books/{book_id}/quotes", response_model=QuoteResponse, status_code=status.HTTP_201_CREATED)
def create_quote(book_id: int, quote: QuoteCreate, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    db_quote = Quote(book_id=book_id, **quote.model_dump())
    db.add(db_quote)
    db.commit()
    db.refresh(db_quote)
    return db_quote


@router.put("/quotes/{quote_id}", response_model=QuoteResponse)
def update_quote(quote_id: int, quote_update: QuoteUpdate, db: Session = Depends(get_db)):
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(status_code=404, detail="Cita no encontrada")

    for key, value in quote_update.model_dump(exclude_unset=True).items():
        setattr(quote, key, value)

    db.commit()
    db.refresh(quote)
    return quote


@router.delete("/quotes/{quote_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_quote(quote_id: int, db: Session = Depends(get_db)):
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(status_code=404, detail="Cita no encontrada")
    db.delete(quote)
    db.commit()
    return None
