import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import models
from .config import ADMIN_EMAIL, ADMIN_PASSWORD, FRONTEND_ORIGIN
from .database import Base, SessionLocal, engine
from .routers import admin, auth, complaints, workflow
from .security import hash_password

DEFAULT_DEPARTMENTS = ["Roads", "Water Supply", "Sanitation", "Electricity", "Parks", "Other"]


def seed():
    db = SessionLocal()
    try:
        for name in DEFAULT_DEPARTMENTS:
            if not db.query(models.Department).filter_by(name=name).first():
                db.add(models.Department(name=name))
        if not db.query(models.User).filter_by(role=models.ROLE_ADMIN).first():
            db.add(models.User(name="Admin", email=ADMIN_EMAIL.lower(),
                               password_hash=hash_password(ADMIN_PASSWORD), role=models.ROLE_ADMIN))
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed()
    yield


app = FastAPI(title="Civic Issue Management API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys([
        FRONTEND_ORIGIN,
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ])),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth.router)
app.include_router(complaints.router)
app.include_router(workflow.router)
app.include_router(admin.router)


@app.get("/health", tags=["Meta"])
def health():
    return {"status": "ok"}
