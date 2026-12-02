from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from config.database import get_db
from schemas.category import CategoryResponse
from services.categoryService import get_categories, create_category
from services.authService import get_current_user

router = APIRouter(
    prefix="/categories",
    tags=["categories"],
    dependencies=[Depends(get_current_user)],
)


class CategoryCreate(BaseModel):
    name: str
    type: str  # "sale" o "expense"


@router.get("/", response_model=list[CategoryResponse])
def get_categories_route(type: str, db: Session = Depends(get_db)):
    """Retorna todas las categorías filtradas por tipo: 'sale' o 'expense'."""
    return get_categories(db, type)


@router.post("/", response_model=CategoryResponse)
def create_category_route(data: CategoryCreate, db: Session = Depends(get_db)):
    """Crea una nueva categoría (o devuelve la existente si ya existe con ese nombre)."""
    return create_category(db, data.name, data.type)
