import logging
import threading
import time
from typing import Callable

import pandas as pd

logger = logging.getLogger(__name__)

# Daily cases and deaths reported to the World Health Organization, by country.
# Updated weekly by WHO. https://data.who.int/dashboards/covid19/data
WHO_DAILY_URL = (
    "https://srhdpeuwpubsa.blob.core.windows.net/whdh/COVID/"
    "WHO-COVID-19-global-daily-data.csv"
)
# Static population table (JHU CSSE). The repository is archived but the file
# stays online, and population figures do not need daily updates.
COUNTRY_INFO_URL = (
    "https://raw.githubusercontent.com/CSSEGISandData/COVID-19/master/"
    "csse_covid_19_data/UID_ISO_FIPS_LookUp_Table.csv"
)

CACHE_TTL_SECONDS = 6 * 60 * 60
RECENT_DAYS = 28

# Ships and other "international conveyances" are not countries.
EXCLUDED_REGIONS = {"OTHER"}

# WHO uses official long names; show the usual short ones instead.
DISPLAY_NAMES = {
    "US": "United States",
    "GB": "United Kingdom",
    "BO": "Bolivia",
    "VE": "Venezuela",
    "KP": "North Korea",
    "KR": "South Korea",
    "LA": "Laos",
    "FM": "Micronesia",
    "XK": "Kosovo",
    "PS": "Palestine",
    "RU": "Russia",
    "IR": "Iran",
    "SY": "Syria",
    "TZ": "Tanzania",
    "MD": "Moldova",
    "VN": "Vietnam",
    "CD": "DR Congo",
    "CG": "Congo",
    "TR": "Türkiye",
    "BQ": "Caribbean Netherlands",
}

FREQUENCY_FORMATS = {
    "year": "%Y",
    "month": "%Y-%m",
    "day": "%Y-%m-%d",
}


def read_who_csv(source) -> pd.DataFrame:
    df = pd.read_csv(
        source,
        encoding="utf-8-sig",
        # "NA" is Namibia's country code, not a missing value.
        keep_default_na=False,
        na_values={column: [""] for column in ("New_cases", "New_deaths", "Cumulative_cases", "Cumulative_deaths")},
        dtype={"Country_code": "string", "Country": "string", "WHO_region": "string"},
    )
    df = df.rename(
        columns={
            "Date_reported": "date",
            "Country_code": "country_code",
            "Country": "country_name",
            "WHO_region": "who_region",
            "New_cases": "new_cases",
            "Cumulative_cases": "cumulative_cases",
            "New_deaths": "new_deaths",
            "Cumulative_deaths": "cumulative_deaths",
        }
    )
    df = df[~df["who_region"].isin(EXCLUDED_REGIONS)].copy()
    df["date"] = pd.to_datetime(df["date"], format="%Y-%m-%d")
    # Empty "new" values mean nothing was reported that day.
    for column in ("new_cases", "new_deaths", "cumulative_cases", "cumulative_deaths"):
        df[column] = df[column].fillna(0).astype("int64")
    df["country_name"] = df["country_code"].map(DISPLAY_NAMES).fillna(df["country_name"])
    return df


class WHORepository:
    def __init__(
        self,
        loader: Callable[[], pd.DataFrame] | None = None,
        ttl_seconds: int = CACHE_TTL_SECONDS,
    ):
        self._loader = loader or (lambda: read_who_csv(WHO_DAILY_URL))
        self._ttl = ttl_seconds
        self._lock = threading.Lock()
        self._data: pd.DataFrame | None = None
        self._loaded_at = 0.0
        self._population: dict[str, float] | None = None

    def get_data(self) -> pd.DataFrame:
        with self._lock:
            if self._data is None or time.monotonic() - self._loaded_at > self._ttl:
                try:
                    self._data = self._loader()
                    self._loaded_at = time.monotonic()
                except Exception:
                    if self._data is None:
                        raise
                    # Keep serving the previous copy if WHO is unreachable.
                    logger.exception("WHO data refresh failed, serving cached data")
            return self._data

    def get_latest_by_country(self) -> pd.DataFrame:
        df = self.get_data()
        last_date = df["date"].max()
        recent = df[df["date"] > last_date - pd.Timedelta(days=RECENT_DAYS)]
        recent_totals = recent.groupby("country_code")[["new_cases", "new_deaths"]].sum()

        latest = (
            df.sort_values("date")
            .groupby("country_code", as_index=False)
            .last()
            .set_index("country_code")
        )
        latest["new_cases_28d"] = recent_totals["new_cases"].reindex(latest.index).fillna(0)
        latest["new_deaths_28d"] = recent_totals["new_deaths"].reindex(latest.index).fillna(0)
        return latest.reset_index()

    def get_country_timeseries(self, country_code: str) -> pd.DataFrame:
        df = self.get_data()
        return df[df["country_code"] == country_code.upper()]

    def get_population(self, country_code: str) -> float | None:
        if self._population is None:
            table = pd.read_csv(
                COUNTRY_INFO_URL,
                usecols=["iso2", "Province_State", "Population"],
                keep_default_na=False,
                na_values={"Population": [""]},
            )
            # Country-level rows have no province.
            table = table[table["Province_State"] == ""].dropna(subset=["Population"])
            self._population = dict(zip(table["iso2"], table["Population"]))
        return self._population.get(country_code.upper())
