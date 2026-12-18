from datetime import date
from enum import Enum

from pydantic import BaseModel


class TimeseriesFrequency(str, Enum):
    YEAR = "year"
    MONTH = "month"
    DAY = "day"


class CountrySummary(BaseModel):
    country_code: str
    country_name: str
    who_region: str
    date_reported: date
    confirmed: int
    deaths: int
    new_cases_28d: int
    new_deaths_28d: int


class GlobalSummary(BaseModel):
    date_reported: date
    confirmed: int
    deaths: int
    new_cases_28d: int
    new_deaths_28d: int
    countries: int


class TimeseriesPoint(BaseModel):
    period: str
    new_cases: int
    new_deaths: int


class CountryTimeseries(BaseModel):
    country_code: str
    country_name: str
    frequency: TimeseriesFrequency
    year: str | None = None
    available_years: list[str]
    data: list[TimeseriesPoint]


class CountryInformation(BaseModel):
    country_code: str
    country_name: str
    population: float | None = None


class WeeklyIndicator(BaseModel):
    """Rate per 100,000 ER visits / hospitalisations / SOS Médecins visits."""

    value: float | None = None
    previous: float | None = None


class FranceIndicators(BaseModel):
    er_visits: WeeklyIndicator
    hospitalisations: WeeklyIndicator
    sos_medecins: WeeklyIndicator


class DepartmentActivity(FranceIndicators):
    code: str
    name: str
    region: str


class FranceActivity(BaseModel):
    week: str
    week_start: date
    previous_week_start: date
    national: FranceIndicators
    departments: list[DepartmentActivity]
