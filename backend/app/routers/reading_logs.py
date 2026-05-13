from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import Book, ReadingLog
from app.schemas.reading_log import (
    ReadingLogCreate, ReadingLogUpdate, ReadingLogResponse
)

router = APIRouter()


@router.get("/books/{book_id}/logs", response_model=List[ReadingLogResponse])
def list_logs(book_id: int, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    logs = (
        db.query(ReadingLog)
        .filter(ReadingLog.book_id == book_id)
        .order_by(ReadingLog.log_date.desc())
        .all()
    )
    return logs


@router.post("/books/{book_id}/logs", response_model=ReadingLogResponse, status_code=status.HTTP_201_CREATED)
def create_log(book_id: int, log: ReadingLogCreate, db: Session = Depends(get_db)):
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Libro no encontrado")

    db_log = ReadingLog(book_id=book_id, **log.model_dump())
    db.add(db_log)
    db.commit()
    db.refresh(db_log)
    return db_log


@router.put("/logs/{log_id}", response_model=ReadingLogResponse)
def update_log(log_id: int, log_update: ReadingLogUpdate, db: Session = Depends(get_db)):
    log = db.query(ReadingLog).filter(ReadingLog.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")

    for key, value in log_update.model_dump(exclude_unset=True).items():
        setattr(log, key, value)

    db.commit()
    db.refresh(log)
    return log


@router.delete("/logs/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_log(log_id: int, db: Session = Depends(get_db)):
    log = db.query(ReadingLog).filter(ReadingLog.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    db.delete(log)
    db.commit()
    return None
