from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Book, Review
from app.schemas.review import ReviewCreate, ReviewUpdate, ReviewResponse

router = APIRouter()


@router.get("/books/{book_id}/review", response_model=ReviewResponse)
def get_review(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    review = db.query(Review).filter(Review.book_id == book_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Este libro no tiene reseña")
    return review


@router.post("/books/{book_id}/review", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(book_id: int, review: ReviewCreate, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    existing = db.query(Review).filter(Review.book_id == book_id).first()
    if existing:
        raise HTTPException(status_code=409, detail="Este libro ya tiene una reseña. Usa PUT para actualizar.")

    db_review = Review(book_id=book_id, **review.model_dump())
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    return db_review


@router.put("/books/{book_id}/review", response_model=ReviewResponse)
def update_review(book_id: int, review_update: ReviewUpdate, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    review = db.query(Review).filter(Review.book_id == book_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Reseña no encontrada")

    for key, value in review_update.model_dump(exclude_unset=True).items():
        setattr(review, key, value)

    db.commit()
    db.refresh(review)
    return review


@router.delete("/books/{book_id}/review", status_code=status.HTTP_204_NO_CONTENT)
def delete_review(book_id: int, db: Session = Depends(get_db)):
    review = db.query(Review).filter(Review.book_id == book_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Reseña no encontrada")
    db.delete(review)
    db.commit()
    return None
