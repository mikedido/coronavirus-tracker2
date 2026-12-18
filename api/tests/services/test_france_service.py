import pytest

from src.repositories.spf import DEPARTMENTS_DATASET, NATIONAL_DATASET, SPFRepository, fetch_latest_weeks
from src.services.france import FranceService


def row(day, week, er, hospit, sos, **extra):
    return {
        "date_complet": day,
        "semaine": week,
        "taux_passages_covid_sau": er,
        "taux_hospit_covid_sau": hospit,
        "taux_actes_covid_sos": sos,
        **extra,
    }


def fake_fetch(dataset, where, select, order_by=None, limit=None):
    if limit == 1:
        return [{"date_complet": "2026-12-07"}]
    assert "date'2026-11-30'" in where
    if dataset == NATIONAL_DATASET:
        return [row("2026-12-07", "2026-S50", 776.1, 1551.5, 1484.9), row("2026-11-30", "2026-S49", 592.3, 1161.8, 1426.7)]
    assert dataset == DEPARTMENTS_DATASET
    dep = {"dep": "36", "libgeo": "Indre", "reglib": "Centre-Val de Loire"}
    return [
        row("2026-12-07", "2026-S50", 632.1, 1960.8, None, **dep),
        row("2026-11-30", "2026-S49", 500.0, 1000.0, None, **dep),
        row("2026-12-07", "2026-S50", 100.0, 0.0, 300.0, dep="2A", libgeo="Corse-du-Sud", reglib="Corse"),
    ]


@pytest.fixture
def service():
    return FranceService(SPFRepository(loader=lambda: fetch_latest_weeks(fake_fetch)))


def test_national_week_and_previous(service):
    activity = service.get_activity()
    assert activity.week == "2026-S50"
    assert str(activity.previous_week_start) == "2026-11-30"
    assert activity.national.er_visits.value == 776.1
    assert activity.national.er_visits.previous == 592.3


def test_departments_pair_current_and_previous_week(service):
    departments = {d.code: d for d in service.get_activity().departments}
    assert set(departments) == {"36", "2A"}
    assert departments["36"].er_visits.previous == 500.0
    # No SOS Médecins association in that department: stays empty, not 0.
    assert departments["36"].sos_medecins.value is None
    # No row for the previous week: no comparison.
    assert departments["2A"].er_visits.previous is None
