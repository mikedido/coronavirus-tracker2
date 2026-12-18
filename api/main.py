import threading

import uvicorn
from src.app import get_application
from src.routers.covid19 import repository
from src.routers.france import repository as france_repository

app = get_application()

# Download the WHO and Santé publique France data in the background so the first request is fast.
threading.Thread(target=repository.get_data, daemon=True).start()
threading.Thread(target=france_repository.get_latest_weeks, daemon=True).start()

if __name__ == "__main__":
    uvicorn.run("main:app", reload=True, port=8085)
