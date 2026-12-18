from fastapi import status
from fastapi.testclient import TestClient

base_url = "/v1/who"


def test_global(test_client: TestClient):
    response = test_client.get(base_url + "/global/daily")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["countries"] == 3


def test_countries(test_client: TestClient):
    response = test_client.get(base_url + "/countries/daily")

    assert response.status_code == status.HTTP_200_OK
    assert len(response.json()) == 3


def test_country(test_client: TestClient):
    response = test_client.get(base_url + "/countries/daily", params={"country_code": "fr"})

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["country_name"] == "France"


def test_country_timeseries(test_client: TestClient):
    params = {"country_code": "fr", "frequency": "month", "year": "2021"}
    response = test_client.get(base_url + "/countries/timeseries", params=params)

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["data"] == [{"period": "2021-01", "new_cases": 1000, "new_deaths": 20}]


def test_unknown_country(test_client: TestClient):
    response = test_client.get(base_url + "/countries/daily", params={"country_code": "zz"})

    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_france_departments(monkeypatch):
    from fastapi.testclient import TestClient

    from src.app import get_application
    from src.repositories.spf import SPFRepository, fetch_latest_weeks
    from src.routers import france as france_router
    from tests.services.test_france_service import fake_fetch

    repo = SPFRepository(loader=lambda: fetch_latest_weeks(fake_fetch))
    monkeypatch.setattr(france_router.france_service, "repository", repo)
    response = TestClient(get_application()).get("/v1/france/departments")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["week"] == "2026-S50"
    assert len(response.json()["departments"]) == 2
