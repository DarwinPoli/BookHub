from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models import Book, ReadingLog, Quote, Review, Wishlist


def build_stats(db: Session):
    total_books = db.query(Book).count()
    total_pages_read = db.query(func.sum(ReadingLog.pages_read)).scalar() or 0
    total_quotes = db.query(func.count(Quote.id)).scalar() or 0
    total_sessions = db.query(func.count(ReadingLog.id)).scalar() or 0
    wishlist_count = db.query(Wishlist).count()

    avg_rating = db.query(func.avg(Review.rating)).scalar()
    average_rating = round(avg_rating, 1) if avg_rating else 0.0

    all_statuses = ['reading', 'finished', 'abandoned', 'pending']
    status_counts = (
        db.query(Book.status, func.count(Book.id))
        .group_by(Book.status)
        .all()
    )
    books_by_status = {}
    for st in all_statuses:
        count = next((c for s, c in status_counts if s == st), 0)
        percentage = round(count / total_books * 100, 1) if total_books > 0 else 0.0
        books_by_status[st] = {"count": count, "percentage": percentage}

    genre_stats = (
        db.query(Book.genre, func.count(Book.id), func.sum(Book.total_pages))
        .group_by(Book.genre)
        .all()
    )
    books_by_genre = []
    for genre, count, pages in genre_stats:
        if not genre:
            genre = "Sin género"
        percentage = round(count / total_books * 100, 1) if total_books > 0 else 0.0
        books_by_genre.append({
            "genre": genre,
            "count": count,
            "percentage": percentage,
            "total_pages": pages or 0
        })

    return {
        "total_books": total_books,
        "total_pages_read": int(total_pages_read),
        "total_quotes": total_quotes,
        "total_sessions": total_sessions,
        "books_by_status": books_by_status,
        "books_by_genre": books_by_genre,
        "average_rating": average_rating,
        "wishlist_count": wishlist_count
    }
