from pydantic import BaseModel


class ClothingTypeCreate(BaseModel):
    """Datos para crear un nuevo tipo de prenda."""
    name: str


class ClothingTypeResponse(BaseModel):
    """Datos que devuelve el API al consultar un tipo de prenda."""
    id: int
    name: str

    class Config:
        from_attributes = True
