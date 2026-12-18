from io import StringIO

import pytest
from fastapi.testclient import TestClient

from src.app import get_application
from src.repositories.who import WHORepository, read_who_csv
from src.routers import covid19 as covid19_router

# Same layout as WHO-COVID-19-global-daily-data.csv (with its BOM).
WHO_SAMPLE_CSV = """﻿Date_reported,Country_code,Country,WHO_region,New_cases,Cumulative_cases,New_deaths,Cumulative_deaths
2020-01-04,FR,France,EUR,,0,,0
2020-03-01,FR,France,EUR,100,100,2,2
2020-03-15,FR,France,EUR,400,500,8,10
2021-01-10,FR,France,EUR,1000,1500,20,30
2026-11-01,FR,France,EUR,7,1507,,30
2026-11-02,FR,France,EUR,43,1550,1,31
2026-11-29,FR,France,EUR,,1550,,31
2026-11-29,NA,Namibia,AFR,5,200,,4
2026-11-29,US,United States of America,AMR,30,9000,3,90
2026-11-29,XJ,International conveyance (Diamond Princess),OTHER,,712,,13
"""


def sample_frame():
    return read_who_csv(StringIO(WHO_SAMPLE_CSV))


@pytest.fixture
def repository() -> WHORepository:
    repo = WHORepository(loader=sample_frame)
    repo._population = {"FR": 65_000_000.0}
    return repo


@pytest.fixture
def test_client(repository, monkeypatch) -> TestClient:
    monkeypatch.setattr(covid19_router.covid_service, "repository", repository)
    return TestClient(get_application())
