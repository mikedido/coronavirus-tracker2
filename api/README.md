# COVID-19 Tracker: API

FastAPI service that serves COVID-19 data from the World Health Organization and Santé publique France.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python main.py          # http://127.0.0.1:8085, docs at /docs
python -m pytest        # offline tests
```

See the [main README](../README.md) for the endpoints, data sources and project structure.
