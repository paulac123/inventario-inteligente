from sqlalchemy.orm import Session
from models.categoryModels import Category
from fastapi import HTTPException


def get_categories(db: Session, type: str):
    """Retorna todas las categorías filtradas por tipo (sale o expense)."""
    result = db.query(Category).filter(Category.type == type).all()
    if not result:
        raise HTTPException(status_code=404, detail="No se encontraron categorías")
    return result


def create_category(db: Session, name: str, type: str) -> Category:
    """Crea una nueva categoría si no existe una con el mismo nombre y tipo."""
    existing = db.query(Category).filter(
        Category.name == name.strip(),
        Category.type == type
    ).first()
    if existing:
        return existing
    cat = Category(name=name.strip(), type=type)
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat
