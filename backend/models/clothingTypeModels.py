from sqlalchemy import Column, Integer, String
from config.database import Base


class ClothingType(Base):
    __tablename__ = "clothing_types"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False, unique=True)
