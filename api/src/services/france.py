from datetime import date

from src.repositories.spf import INDICATORS, SPFRepository
from src.schemas.covid19 import DepartmentActivity, FranceActivity, FranceIndicators, WeeklyIndicator


def _indicators(current: dict, previous: dict | None) -> dict:
    return {
        name: WeeklyIndicator(
            value=current.get(column),
            previous=previous.get(column) if previous else None,
        )
        for name, column in INDICATORS.items()
    }


class FranceService:
    def __init__(self, repository: SPFRepository):
        self.repository = repository

    def get_activity(self) -> FranceActivity:
        data = self.repository.get_latest_weeks()
        week_start, previous_start = data["week_start"], data["previous_week_start"]

        def split(rows: list[dict]) -> tuple[list[dict], list[dict]]:
            return (
                [r for r in rows if r["date_complet"] == week_start],
                [r for r in rows if r["date_complet"] == previous_start],
            )

        national_now, national_before = split(data["national"])
        departments_now, departments_before = split(data["departments"])
        before_by_code = {row["dep"]: row for row in departments_before}

        return FranceActivity(
            week=national_now[0]["semaine"] if national_now else "",
            week_start=date.fromisoformat(week_start),
            previous_week_start=date.fromisoformat(previous_start),
            national=FranceIndicators(
                **_indicators(national_now[0] if national_now else {}, national_before[0] if national_before else None)
            ),
            departments=sorted(
                (
                    DepartmentActivity(
                        code=row["dep"],
                        name=row["libgeo"],
                        region=row["reglib"],
                        **_indicators(row, before_by_code.get(row["dep"])),
                    )
                    for row in departments_now
                ),
                key=lambda department: department.code,
            ),
        )
