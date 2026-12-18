import pytest
from fastapi import HTTPException

from src.schemas.covid19 import TimeseriesFrequency
from src.services.covid19 import Covid19Service


@pytest.fixture
def service(repository) -> Covid19Service:
    return Covid19Service(repository)


def test_countries_exclude_conveyances_and_keep_namibia(service):
    codes = {country.country_code for country in service.get_countries()}
    assert codes == {"FR", "NA", "US"}


def test_country_uses_latest_cumulative_and_short_name(service):
    us = service.get_country("us")
    assert us.country_name == "United States"
    assert us.confirmed == 9000
    assert us.deaths == 90
    assert str(us.date_reported) == "2026-11-29"


def test_recent_activity_covers_last_28_days(service):
    # 28 days ending 2026-11-29 start on 2026-11-02: the 7 cases of 11-01 are out.
    france = service.get_country("FR")
    assert france.new_cases_28d == 43
    assert france.new_deaths_28d == 1


def test_global_totals(service):
    world = service.get_global()
    assert world.confirmed == 1550 + 200 + 9000
    assert world.deaths == 31 + 4 + 90
    assert world.countries == 3


def test_monthly_timeseries_sums_new_values(service):
    result = service.get_timeseries("FR", TimeseriesFrequency.MONTH, "2020")
    assert result.available_years == ["2020", "2021", "2026"]
    assert [(p.period, p.new_cases, p.new_deaths) for p in result.data] == [
        ("2020-01", 0, 0),
        ("2020-03", 500, 10),
    ]


def test_yearly_timeseries_without_year_filter(service):
    result = service.get_timeseries("FR", TimeseriesFrequency.YEAR)
    assert [(p.period, p.new_cases) for p in result.data] == [
        ("2020", 500),
        ("2021", 1000),
        ("2026", 50),
    ]


def test_unknown_country_is_404(service):
    with pytest.raises(HTTPException) as error:
        service.get_country("ZZ")
    assert error.value.status_code == 404


def test_population(service):
    info = service.get_country_information("FR")
    assert info.population == 65_000_000.0
