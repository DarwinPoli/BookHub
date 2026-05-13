from fastapi import APIRouter, Depends, Response
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import get_db
from app.services.xml_service import build_xml_report
from app.services.stats_service import build_stats
from app.schemas.report import StatsResponse

router = APIRouter()


@router.get("/xml", response_class=PlainTextResponse)
def get_xml_report(db: Session = Depends(get_db)):
    xml_bytes = build_xml_report(db)
    return Response(content=xml_bytes, media_type="application/xml")


@router.get("/xml/download")
def download_xml_report(db: Session = Depends(get_db)):
    xml_bytes = build_xml_report(db)
    fecha = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"biblioteca_{fecha}.xml"
    headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
    return Response(content=xml_bytes, media_type="application/xml", headers=headers)


@router.get("/stats", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    return build_stats(db)
