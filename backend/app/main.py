from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from app.database import engine, Base
from app.routers import books, reading_logs, quotes, reviews, wishlist, reports

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Diario de Lectura API",
    description="API REST para gestión de biblioteca personal con reportes XML",
    version="1.0.0",
    redirect_slashes=False
)

# CORS para React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(books.router, prefix="/api/books", tags=["Books"])
app.include_router(reading_logs.router, prefix="/api", tags=["Reading Logs"])
app.include_router(quotes.router, prefix="/api", tags=["Quotes"])
app.include_router(reviews.router, prefix="/api", tags=["Reviews"])
app.include_router(wishlist.router, prefix="/api/wishlist", tags=["Wishlist"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])


@app.get("/")
def root():
    return {"message": "Diario de Lectura API", "status": "running"}


@app.get("/health")
def health():
    return {"status": "ok"}
