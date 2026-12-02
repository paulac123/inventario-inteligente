from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from config.database import get_db
from schemas.clothingType import ClothingTypeCreate, ClothingTypeResponse
from services.clothingTypeService import get_clothing_types, create_clothing_type
from services.authService import get_current_user

router = APIRouter(
    prefix="/clothing-types",
    tags=["clothing-types"],
    dependencies=[Depends(get_current_user)],
)


@router.get("/", response_model=list[ClothingTypeResponse])
def get_clothing_types_route(db: Session = Depends(get_db)):
    """Retorna todos los tipos de prenda."""
    return get_clothing_types(db)


@router.post("/", response_model=ClothingTypeResponse)
def create_clothing_type_route(data: ClothingTypeCreate, db: Session = Depends(get_db)):
    """Crea un tipo de prenda nuevo (o devuelve el existente si ya existe)."""
    return create_clothing_type(db, data.name)
