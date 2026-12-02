import unicodedata
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models.clothingTypeModels import ClothingType

DEFAULT_CLOTHING_TYPES = [
    'Blusa', 'Pantalón', 'Jeans', 'Capri', 'Short',
    'Falda', 'Vestido', 'Conjunto', 'Torero', 'Chaqueta', 'Cinturón',
]


def _normalize(text: str) -> str:
    """Pasa a minúsculas y quita tildes para comparar nombres (ej. 'Cinturón' == 'cinturon')."""
    return unicodedata.normalize('NFD', text.strip().lower()).encode('ascii', 'ignore').decode('ascii')


def _seed_defaults(db: Session) -> None:
    """Si la tabla está vacía, la llena con los tipos de prenda originales."""
    if db.query(ClothingType).first() is None:
        db.add_all([ClothingType(name=n) for n in DEFAULT_CLOTHING_TYPES])
        db.commit()


def get_clothing_types(db: Session) -> list[ClothingType]:
    """Retorna todos los tipos de prenda en orden de creación."""
    _seed_defaults(db)
    return db.query(ClothingType).order_by(ClothingType.id).all()


def get_clothing_type_names(db: Session) -> set[str]:
    """Retorna solo los nombres de los tipos de prenda."""
    return {t.name for t in get_clothing_types(db)}


def create_clothing_type(db: Session, name: str) -> ClothingType:
    """Crea un tipo de prenda nuevo, o devuelve el existente si ya hay uno con ese nombre."""
    clean = name.strip()
    if not clean:
        raise HTTPException(status_code=400, detail="El nombre del tipo de prenda es requerido")
    if len(clean) > 50:
        raise HTTPException(status_code=400, detail="El nombre no puede tener más de 50 caracteres")

    _seed_defaults(db)
    key = _normalize(clean)
    existing = next((t for t in db.query(ClothingType).all() if _normalize(t.name) == key), None)
    if existing:
        return existing

    clothing_type = ClothingType(name=clean)
    db.add(clothing_type)
    db.commit()
    db.refresh(clothing_type)
    return clothing_type
