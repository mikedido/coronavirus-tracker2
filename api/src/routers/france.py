from fastapi import APIRouter

from src.repositories.spf import SPFRepository
from src.schemas.covid19 import FranceActivity
from src.services.france import FranceService

router = APIRouter()
repository = SPFRepository()
france_service = FranceService(repository)


@router.get("/departments")
def get_departments_activity() -> FranceActivity:
    """Latest weekly COVID-19 activity by department (Santé publique France)."""
    return france_service.get_activity()
