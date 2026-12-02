import api from './api'

export const DEFAULT_CLOTHING_TYPES = [
    'Blusa', 'Pantalón', 'Jeans', 'Capri', 'Short',
    'Falda', 'Vestido', 'Conjunto', 'Torero', 'Chaqueta', 'Cinturón',
]

// Valor especial usado en los <select> para la opción "+ Agregar nuevo tipo…"
export const NEW_CLOTHING_TYPE_OPTION = '__new__'

/** Devuelve la lista de nombres de tipos de prenda. Si el backend falla, usa la lista original. */
export const getClothingTypes = async () => {
    try {
        const response = await api.get('/clothing-types/')
        return response.data.map(t => t.name)
    } catch {
        return DEFAULT_CLOTHING_TYPES
    }
}

export const createClothingType = async (name) => {
    const response = await api.post('/clothing-types/', { name })
    return response.data
}

/**
 * Pide el nombre del nuevo tipo, lo crea y devuelve el nombre guardado.
 * Devuelve null si el usuario cancela. Lanza error si falla la creación.
 */
export const promptAndCreateClothingType = async () => {
    const name = window.prompt('Nombre del nuevo tipo de prenda:')
    if (!name || !name.trim()) return null
    const created = await createClothingType(name.trim())
    return created.name
}
