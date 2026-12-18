from fastapi import APIRouter

from src.repositories.who import WHORepository
from src.schemas.covid19 import (
    CountryInformation,
    CountrySummary,
    CountryTimeseries,
    GlobalSummary,
    TimeseriesFrequency,
)
from src.services.covid19 import Covid19Service

router = APIRouter()
repository = WHORepository()
covid_service = Covid19Service(repository)


@router.get("/global/daily")
def get_global_report() -> GlobalSummary:
    return covid_service.get_global()


@router.get("/countries/daily")
def get_countries_report(country_code: str | None = None) -> list[CountrySummary] | CountrySummary:
    if country_code:
        return covid_service.get_country(country_code)
    return covid_service.get_countries()


@router.get("/countries/timeseries")
def get_country_timeseries(
    country_code: str,
    frequency: TimeseriesFrequency = TimeseriesFrequency.MONTH,
    year: str | None = None,
) -> CountryTimeseries:
    return covid_service.get_timeseries(country_code, frequency, year)


@router.get("/countries/informations")
def get_country_information(country_code: str) -> CountryInformation:
    return covid_service.get_country_information(country_code)
