from fastapi import APIRouter
from src.routers import healthcheck, covid19, france

router = APIRouter()


router.include_router(healthcheck.router, tags=["healthcheck"])
router.include_router(
    covid19.router, tags=["COVID-19: World Health Organization"], prefix="/v1/who"
)
router.include_router(
    france.router, tags=["COVID-19 in France: Santé publique France"], prefix="/v1/france"
)
