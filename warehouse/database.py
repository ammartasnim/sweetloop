# Equivalent of application.properties in the Spring TP:
# it tells the app WHERE the database is.
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

# uvicorn main:app --reload --port 8001 

# SQLite = a database stored in a single file (warehouse.db). Nothing to install.
# Later, to use PostgreSQL, you only change this line:
# "postgresql://user:password@localhost:5432/warehouse"
DATABASE_URL = "sqlite:///./warehouse.db"
# DATABASE_URL = "postgresql://postgres:postgrespw@localhost:5432/sl_warehouse"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
# engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine, autoflush=False)


class Base(DeclarativeBase):
    pass


# Gives each request its own database session, then closes it.
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
