from lxml import etree
from sqlalchemy.orm import Session, joinedload
from datetime import datetime

from app.models import Book
from app.models.reading_log import ReadingLog
from app.services.stats_service import build_stats


def build_xml_report(db: Session) -> bytes:
    stats = build_stats(db)

    root = etree.Element("biblioteca")

    _build_metadata(root, stats)
    _build_estadisticas(root, stats)
    _build_libros(db, root)
    _build_wishlist(db, root)

    return etree.tostring(
        root,
        pretty_print=True,
        xml_declaration=True,
        encoding="UTF-8"
    )


def _build_metadata(parent: etree._Element, stats: dict):
    metadata = etree.SubElement(parent, "metadata")
    etree.SubElement(metadata, "generado_en").text = datetime.now().isoformat(timespec='seconds')
    etree.SubElement(metadata, "total_libros").text = str(stats["total_books"])
    etree.SubElement(metadata, "total_paginas_leidas").text = str(stats["total_pages_read"])
    etree.SubElement(metadata, "total_citas").text = str(stats["total_quotes"])
    etree.SubElement(metadata, "total_sesiones").text = str(stats["total_sessions"])


def _build_estadisticas(parent: etree._Element, stats: dict):
    estadisticas = etree.SubElement(parent, "estadisticas")
    etree.SubElement(estadisticas, "promedio_calificacion").text = str(stats["average_rating"])

    por_estado = etree.SubElement(estadisticas, "por_estado")
    for st, data in stats["books_by_status"].items():
        estado_elem = etree.SubElement(por_estado, "estado")
        estado_elem.set("nombre", st)
        estado_elem.set("cantidad", str(data["count"]))
        estado_elem.set("porcentaje", str(data["percentage"]))

    por_genero = etree.SubElement(estadisticas, "por_genero")
    for g in stats["books_by_genre"]:
        genero_elem = etree.SubElement(por_genero, "genero")
        genero_elem.set("nombre", g["genre"])
        genero_elem.set("cantidad", str(g["count"]))
        genero_elem.set("porcentaje", str(g["percentage"]))
        genero_elem.set("total_paginas", str(g["total_pages"]))


def _build_libros(db: Session, parent: etree._Element):
    books = (
        db.query(Book)
        .options(
            joinedload(Book.reading_logs),
            joinedload(Book.quotes),
            joinedload(Book.review)
        )
        .all()
    )

    libros_elem = etree.SubElement(parent, "libros")
    libros_elem.set("total", str(len(books)))

    for book in books:
        libro_elem = etree.SubElement(libros_elem, "libro")
        libro_elem.set("id", str(book.id))
        libro_elem.set("estado", book.status or "pending")

        etree.SubElement(libro_elem, "titulo").text = book.title
        etree.SubElement(libro_elem, "autor").text = book.author or ""
        etree.SubElement(libro_elem, "genero").text = book.genre or ""
        etree.SubElement(libro_elem, "paginas_total").text = str(book.total_pages)

        pages_read = sum(log.pages_read or 0 for log in book.reading_logs)
        percentage = round(pages_read / book.total_pages * 100, 1) if book.total_pages > 0 else 0.0
        etree.SubElement(libro_elem, "paginas_leidas").text = str(pages_read)
        etree.SubElement(libro_elem, "porcentaje_completado").text = str(percentage)
        etree.SubElement(libro_elem, "fecha_inicio").text = str(book.start_date) if book.start_date else ""
        etree.SubElement(libro_elem, "fecha_fin").text = str(book.finish_date) if book.finish_date else ""

        _build_sesiones(libro_elem, book.reading_logs, pages_read)
        _build_citas(libro_elem, book.quotes)
        _build_resena(libro_elem, book.review)


def _build_sesiones(parent: etree._Element, logs: list[ReadingLog], pages_read: int):
    total = len(logs)
    sesiones_elem = etree.SubElement(parent, "sesiones_lectura")
    sesiones_elem.set("total", str(total))
    avg_pages = round(pages_read / total, 1) if total else 0.0
    sesiones_elem.set("promedio_paginas_por_sesion", str(avg_pages))

    for log in sorted(logs, key=lambda x: x.log_date or datetime.min):
        sesion = etree.SubElement(sesiones_elem, "sesion")
        sesion.set("fecha", str(log.log_date) if log.log_date else "")
        sesion.set("paginas", str(log.pages_read))
        nota = etree.SubElement(sesion, "nota")
        nota.text = log.session_note or ""


def _build_citas(parent: etree._Element, quotes: list):
    total = len(quotes)
    citas_elem = etree.SubElement(parent, "citas")
    citas_elem.set("total", str(total))
    for quote in quotes:
        cita = etree.SubElement(citas_elem, "cita")
        cita.set("pagina", str(quote.page_number) if quote.page_number is not None else "")
        etree.SubElement(cita, "texto").text = quote.text
        ctx = etree.SubElement(cita, "contexto")
        ctx.text = quote.context or ""


def _build_resena(parent: etree._Element, review):
    if review:
        resena = etree.SubElement(parent, "resena")
        resena.set("calificacion", str(review.rating))
        etree.SubElement(resena, "texto").text = review.review_text or ""
        fecha = str(review.updated_at.date()) if review.updated_at else ""
        etree.SubElement(resena, "fecha_resena").text = fecha


def _build_wishlist(db: Session, parent: etree._Element):
    from app.models.wishlist import Wishlist
    wishlist_items = db.query(Wishlist).all()
    wishlist_elem = etree.SubElement(parent, "wishlist")
    wishlist_elem.set("total", str(len(wishlist_items)))

    for item in wishlist_items:
        libro_deseado = etree.SubElement(wishlist_elem, "libro_deseado")
        libro_deseado.set("id", str(item.id))
        libro_deseado.set("prioridad", item.priority or "medium")
        etree.SubElement(libro_deseado, "titulo").text = item.title
        etree.SubElement(libro_deseado, "autor").text = item.author or ""
        etree.SubElement(libro_deseado, "motivo").text = item.reason or ""
        etree.SubElement(libro_deseado, "fuente").text = item.source or ""
        fecha = str(item.added_at.date()) if item.added_at else ""
        etree.SubElement(libro_deseado, "fecha_agregado").text = fecha
