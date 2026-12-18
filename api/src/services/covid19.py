from fastapi import HTTPException, status

from src.repositories.who import FREQUENCY_FORMATS, WHORepository
from src.schemas.covid19 import (
    CountryInformation,
    CountrySummary,
    CountryTimeseries,
    GlobalSummary,
    TimeseriesFrequency,
    TimeseriesPoint,
)


def _not_found(country_code: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"No WHO data for country code '{country_code}'",
    )


class Covid19Service:
    def __init__(self, repository: WHORepository):
        self.repository = repository

    def get_countries(self) -> list[CountrySummary]:
        latest = self.repository.get_latest_by_country()
        return [self._to_summary(row) for row in latest.to_dict(orient="records")]

    def get_country(self, country_code: str) -> CountrySummary:
        latest = self.repository.get_latest_by_country()
        match = latest[latest["country_code"] == country_code.upper()]
        if match.empty:
            raise _not_found(country_code)
        return self._to_summary(match.iloc[0].to_dict())

    def get_global(self) -> GlobalSummary:
        latest = self.repository.get_latest_by_country()
        return GlobalSummary(
            date_reported=latest["date"].max().date(),
            confirmed=int(latest["cumulative_cases"].sum()),
            deaths=int(latest["cumulative_deaths"].sum()),
            new_cases_28d=int(latest["new_cases_28d"].sum()),
            new_deaths_28d=int(latest["new_deaths_28d"].sum()),
            countries=len(latest),
        )

    def get_timeseries(
        self, country_code: str, frequency: TimeseriesFrequency, year: str | None = None
    ) -> CountryTimeseries:
        df = self.repository.get_country_timeseries(country_code)
        if df.empty:
            raise _not_found(country_code)

        country_name = str(df["country_name"].iloc[-1])
        years = sorted(df["date"].dt.strftime("%Y").unique().tolist())
        if year:
            df = df[df["date"].dt.strftime("%Y") == year]

        periods = df["date"].dt.strftime(FREQUENCY_FORMATS[frequency.value])
        grouped = df.groupby(periods)[["new_cases", "new_deaths"]].sum()

        return CountryTimeseries(
            country_code=country_code.upper(),
            country_name=country_name,
            frequency=frequency,
            year=year,
            available_years=years,
            data=[
                TimeseriesPoint(period=period, new_cases=int(row.new_cases), new_deaths=int(row.new_deaths))
                for period, row in grouped.iterrows()
            ],
        )

    def get_country_information(self, country_code: str) -> CountryInformation:
        country = self.get_country(country_code)
        return CountryInformation(
            country_code=country.country_code,
            country_name=country.country_name,
            population=self.repository.get_population(country_code),
        )

    @staticmethod
    def _to_summary(row: dict) -> CountrySummary:
        return CountrySummary(
            country_code=row["country_code"],
            country_name=row["country_name"],
            who_region=row["who_region"],
            date_reported=row["date"].date(),
            confirmed=int(row["cumulative_cases"]),
            deaths=int(row["cumulative_deaths"]),
            new_cases_28d=int(row["new_cases_28d"]),
            new_deaths_28d=int(row["new_deaths_28d"]),
        )
