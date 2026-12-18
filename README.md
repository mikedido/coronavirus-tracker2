<p align="center">
  <img src="front/public/logo192.png" width="72" height="72" alt="" />
</p>

<h1 align="center">COVID-19 Tracker</h1>

<p align="center">
  Worldwide COVID-19 cases and deaths from the World Health Organization,<br />
  and this week's activity in every French department from Santé publique France.
</p>

<p align="center">
  <img src="docs/screenshots/home-light.png" alt="Global overview: key figures, world map of deaths by country and ranked country list" />
</p>

## Features

- **Global overview**: cumulative cases and deaths, plus new cases and deaths over the last 28 days.
- **World map** of deaths or confirmed cases by country. Hover a country for details, click it to open its page.
- **Country list** sortable by cases, deaths, recent activity (last 28 days) or name, with instant filtering.
- **Search** for any country from the header, with keyboard navigation.
- **Country pages** with key figures (case fatality rate, incidence per 100,000 people) and a monthly chart of new cases or new deaths, for the whole pandemic or a single year.
- **France by department**: the latest weekly share of ER visits, hospitalisations and SOS Médecins visits for suspected COVID-19, with the change from the previous week, including overseas departments.
- **Light and dark themes** that follow the operating system setting.

| Country page | France by department |
| --- | --- |
| ![France: key figures and new cases per month since 2020](docs/screenshots/country-chart.png) | ![Map of French departments by share of ER visits for COVID-19, with a ranking](docs/screenshots/france-departments.png) |

<details>
<summary>Dark theme</summary>

![Global overview in dark theme](docs/screenshots/home-dark.png)

</details>

## Data sources

| Source | Used for | Coverage | Updated |
| --- | --- | --- | --- |
| [World Health Organization](https://data.who.int/dashboards/covid19/data) | Cases and deaths by country | 2020 to today, ~240 countries | Weekly |
| [Santé publique France, Odissé](https://odisse.santepubliquefrance.fr/explore/assets/covid-19-passages-aux-urgences-et-actes-sos-medecins-departement/) | Weekly activity by French department | Last two weeks, 101 departments | Weekly |
| [Johns Hopkins CSSE lookup table](https://github.com/CSSEGISandData/COVID-19/blob/master/csse_covid_19_data/UID_ISO_FIPS_LookUp_Table.csv) | Country population (for incidence) | Static | Archived |
| [france-geojson](https://github.com/gregoiredavid/france-geojson) (IGN Admin Express, Licence Ouverte) | Department boundaries | Static | — |

Good to know:

- WHO counts the **confirmed cases that countries report**. Since mass testing stopped, recent figures are far below the real number of infections. The French department indicators (emergency room and SOS Médecins activity) are a better signal of the current wave.
- WHO does not publish recoveries or active cases, so the app does not show them.
- The Johns Hopkins COVID-19 repository stopped updating on 10 March 2023. This project used it before switching to WHO data.

## Architecture

```
coronavirus-tracker2/
├── api/      FastAPI service: downloads, caches and reshapes the data
└── front/    React app (Create React App): maps, charts and pages
```

The API downloads the WHO CSV (~27 MB) and the Santé publique France data when it starts. It keeps both in memory and refreshes them every 6 hours. If a source is unreachable during a refresh, it keeps serving the last copy.

The front end uses React 18, React Router, styled-components, d3 for the maps and Recharts for the charts.

### API endpoints

| Method and path | Returns |
| --- | --- |
| `GET /v1/who/global/daily` | World totals and new cases/deaths over the last 28 days |
| `GET /v1/who/countries/daily` | Latest figures for every country |
| `GET /v1/who/countries/daily?country_code=FR` | Latest figures for one country (ISO 3166-1 alpha-2 code) |
| `GET /v1/who/countries/timeseries?country_code=FR&frequency=month&year=2022` | New cases and deaths per `day`, `month` or `year`; `year` is optional |
| `GET /v1/who/countries/informations?country_code=FR` | Country population |
| `GET /v1/france/departments` | This week and last week, for France and each department |
| `GET /healthcheck` | `{"message": "API UP!"}` |

Interactive documentation is available at <http://127.0.0.1:8085/docs> while the API is running.

## Getting started

### Requirements

- Python 3.12
- Node.js 18 or later

### Run the API

```bash
cd api
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

The API listens on <http://127.0.0.1:8085>. The first requests can take a few seconds while the data downloads.

### Run the front end

```bash
cd front
npm install
npm start
```

The app opens on <http://localhost:3000>. To use an API at another address, set `REACT_APP_API_ROOT` (default: `http://127.0.0.1:8085`):

```bash
REACT_APP_API_ROOT=https://api.example.com npm start
```

### Tests

```bash
# API: runs offline on small sample datasets
cd api && python -m pytest

# Front end
cd front && CI=true npm test -- --watchAll=false
```

GitHub Actions runs both test suites and the front-end build on every push (`.github/workflows/ci.yml`).

## Project structure

```
api/
├── main.py                       Entry point (uvicorn, port 8085)
├── src/
│   ├── app.py                    FastAPI application and CORS
│   ├── repositories/
│   │   ├── who.py                WHO CSV download, parsing and cache
│   │   └── spf.py                Santé publique France (Odissé API) client and cache
│   ├── services/                 Aggregations: latest figures, time series, weekly change
│   ├── routers/                  HTTP routes
│   └── schemas/                  Pydantic response models
└── tests/
front/
├── public/geo/                   French department boundaries (GeoJSON)
└── src/
    ├── pages/                    Home and Country pages
    ├── components/               Maps, charts, country list, search bar, UI kit
    ├── hooks/                    Data fetching with a shared cache, theme colors
    └── config.js                 API address and chart series
```
