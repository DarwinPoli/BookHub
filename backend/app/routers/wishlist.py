from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel

from app.database import get_db
from app.models import Wishlist, Book
from app.schemas.wishlist import WishlistCreate, WishlistUpdate, WishlistResponse
from app.schemas.book import BookResponse

router = APIRouter()


class MoveToLibraryBody(BaseModel):
    total_pages: Optional[int] = None


@router.get("/", response_model=List[WishlistResponse])
def list_wishlist(db: Session = Depends(get_db)):
    items = db.query(Wishlist).all()
    priority_map = {'high': 0, 'medium': 1, 'low': 2}
    items.sort(key=lambda x: priority_map.get(x.priority, 99))
    return items


@router.post("/", response_model=WishlistResponse, status_code=status.HTTP_201_CREATED)
def create_wishlist_item(item: WishlistCreate, db: Session = Depends(get_db)):
    db_item = Wishlist(**item.model_dump())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.put("/{item_id}", response_model=WishlistResponse)
def update_wishlist_item(item_id: int, item_update: WishlistUpdate, db: Session = Depends(get_db)):
    item = db.query(Wishlist).filter(Wishlist.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item no encontrado")

    for key, value in item_update.model_dump(exclude_unset=True).items():
        setattr(item, key, value)

    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_wishlist_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Wishlist).filter(Wishlist.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item no encontrado")
    db.delete(item)
    db.commit()
    return None


@router.post("/{item_id}/move-to-library", response_model=BookResponse, status_code=status.HTTP_201_CREATED)
def move_to_library(item_id: int, body: MoveToLibraryBody, db: Session = Depends(get_db)):
    item = db.query(Wishlist).filter(Wishlist.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item no encontrado")

    new_book = Book(
        title=item.title,
        author=item.author,
        status='pending',
        total_pages=body.total_pages or 1
    )
    db.add(new_book)
    db.flush()  # para obtener el id

    # Eliminar de wishlist
    db.delete(item)

    db.commit()
    db.refresh(new_book)
    return new_book
