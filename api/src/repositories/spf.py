import logging
import threading
import time
from datetime import date, timedelta
from typing import Callable

import httpx

logger = logging.getLogger(__name__)

# Santé publique France open data portal (Opendatasoft "explore" API v2.1).
# https://odisse.santepubliquefrance.fr
ODISSE_API = "https://odisse.santepubliquefrance.fr/api/explore/v2.1/catalog/datasets"
DEPARTMENTS_DATASET = "covid-19-passages-aux-urgences-et-actes-sos-medecins-departement"
NATIONAL_DATASET = "covid-19-passages-aux-urgences-et-actes-sos-medecins-france"
ALL_AGES = "Tous âges"
CACHE_TTL_SECONDS = 6 * 60 * 60

INDICATORS = {
    "er_visits": "taux_passages_covid_sau",
    "hospitalisations": "taux_hospit_covid_sau",
    "sos_medecins": "taux_actes_covid_sos",
}


def fetch_records(dataset: str, where: str, select: str, order_by: str | None = None, limit: int | None = None) -> list[dict]:
    if limit is not None:
        endpoint, params = "records", {"limit": limit}
    else:
        endpoint, params = "exports/json", {}
    params.update({"where": where, "select": select})
    if order_by:
        params["order_by"] = order_by
    response = httpx.get(f"{ODISSE_API}/{dataset}/{endpoint}", params=params, timeout=60)
    response.raise_for_status()
    body = response.json()
    return body["results"] if limit is not None else body


def fetch_latest_weeks(fetch: Callable[..., list[dict]] = fetch_records) -> dict:
    """Last two weeks of the department and national datasets, all ages."""
    latest = fetch(
        NATIONAL_DATASET,
        where=f"sursaud_cl_age_gene='{ALL_AGES}'",
        select="date_complet",
        order_by="date_complet desc",
        limit=1,
    )[0]["date_complet"]
    previous = (date.fromisoformat(latest) - timedelta(days=7)).isoformat()

    where = f"sursaud_cl_age_gene='{ALL_AGES}' and date_complet >= date'{previous}'"
    columns = "date_complet,semaine," + ",".join(INDICATORS.values())
    return {
        "week_start": latest,
        "previous_week_start": previous,
        "departments": fetch(DEPARTMENTS_DATASET, where=where, select=f"{columns},dep,libgeo,reglib"),
        "national": fetch(NATIONAL_DATASET, where=where, select=columns),
    }


class SPFRepository:
    def __init__(self, loader: Callable[[], dict] | None = None, ttl_seconds: int = CACHE_TTL_SECONDS):
        self._loader = loader or fetch_latest_weeks
        self._ttl = ttl_seconds
        self._lock = threading.Lock()
        self._data: dict | None = None
        self._loaded_at = 0.0

    def get_latest_weeks(self) -> dict:
        with self._lock:
            if self._data is None or time.monotonic() - self._loaded_at > self._ttl:
                try:
                    self._data = self._loader()
                    self._loaded_at = time.monotonic()
                except Exception:
                    if self._data is None:
                        raise
                    logger.exception("Santé publique France refresh failed, serving cached data")
            return self._data
