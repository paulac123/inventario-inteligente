import { useState, useEffect } from 'react'
import { createProduct, updateProduct } from '../services/productService'
import getCategories, { createCategory } from '../services/categoryService'
import { getClothingTypes, promptAndCreateClothingType, NEW_CLOTHING_TYPE_OPTION } from '../services/clothingTypeService'

const ProductModal = ({ onClose, onSuccess, product }) => {
    const [name, setName] = useState(product?.name || '')
    const [reference, setReference] = useState(product?.reference || '')
    const [supplierId, setSupplierId] = useState(product?.supplier_id || '')
    const [suppliers, setSuppliers] = useState([])
    const [search, setSearch] = useState('')
    const [open, setOpen] = useState(false)
    const [salePrice, setSalePrice] = useState(product?.sale_price ? Number(product.sale_price).toLocaleString('es-CO') : '')
    const [costPrice, setCostPrice] = useState(product?.cost_price ? Number(product.cost_price).toLocaleString('es-CO') : '')
    const [barcode, setBarcode] = useState(product?.barcode || '')
    const [qrCode, setQrCode] = useState(product?.qr_code || '')
    const [photo, setPhoto] = useState(product?.photo || '')
    const [clothingType, setClothingType] = useState(product?.clothing_type || '')
    const [clothingTypes, setClothingTypes] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        getCategories('sale').then((data) => {
            setSuppliers(data)
            if (product?.supplier_id) {
                const found = data.find(s => s.id === product.supplier_id)
                if (found) setSearch(found.name)
            }
        })
        getClothingTypes().then(types => {
            // Si el producto tiene un tipo que no está en la lista, se agrega para no perderlo al editar
            setClothingTypes(product?.clothing_type && !types.includes(product.clothing_type)
                ? [...types, product.clothing_type]
                : types)
        })
    }, [])

    const handleAddSupplier = async () => {
        const newName = search.trim()
        if (!newName) return
        try {
            const created = await createCategory(newName, 'sale')
            setSuppliers(prev => prev.some(s => s.id === created.id) ? prev : [...prev, created])
            setSupplierId(created.id)
            setSearch(created.name)
            setOpen(false)
            setError('')
        } catch {
            setError('No se pudo crear el proveedor. Intenta de nuevo.')
        }
    }

    const handleClothingTypeChange = async (e) => {
        const value = e.target.value
        if (value !== NEW_CLOTHING_TYPE_OPTION) { setClothingType(value); return }
        try {
            const created = await promptAndCreateClothingType()
            if (!created) return
            setClothingTypes(prev => prev.includes(created) ? prev : [...prev, created])
            setClothingType(created)
            setError('')
        } catch {
            setError('No se pudo crear el tipo de prenda. Intenta de nuevo.')
        }
    }

    const formatCOP = (value) => {
        const num = value.replace(/\D/g, '')
        return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    }
    const parseCOP = (value) => parseFloat(value.replace(/\./g, '')) || 0

    const profitPercent = salePrice && costPrice && parseCOP(costPrice) > 0
        ? (((parseCOP(salePrice) - parseCOP(costPrice)) / parseCOP(costPrice)) * 100).toFixed(1)
        : null

    const handleSave = async () => {
        if (loading) return
        if (!name || !reference || !supplierId || !salePrice || !costPrice || !clothingType) {
            setError('Debes completar nombre, referencia, proveedor, precios y tipo de prenda.')
            return
        }
        try {
            setLoading(true)
            setError('')
            const data = {
                name,
                reference,
                supplier_id: supplierId,
                sale_price: parseCOP(salePrice),
                cost_price: parseCOP(costPrice),
                barcode: barcode || null,
                qr_code: qrCode || null,
                photo: photo || null,
                clothing_type: clothingType || null
            }
            if (product) {
                await updateProduct(product.id, data)
            } else {
                await createProduct(data)
            }
            onSuccess()
            onClose()
        } catch {
            setError('Ocurrió un error al guardar. Intenta de nuevo.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-40">
            <div className="bg-white p-6 rounded-lg w-[480px] shadow-lg max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-bold mb-4">{product ? 'Editar Producto' : 'Nuevo Producto'}</h2>

                <div className="relative mb-3">
                    <input type="text" placeholder="Buscar proveedor..."
                        className="w-full border border-gray-300 rounded-lg p-2"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setSupplierId('') }}
                        onFocus={() => setOpen(true)}
                        onBlur={() => setTimeout(() => setOpen(false), 150)}
                    />
                    {open && (
                        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-lg max-h-48 overflow-y-auto shadow-lg">
                            {suppliers
                                .filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
                                .map(s => (
                                    <li key={s.id} className="px-3 py-2 hover:bg-blue-50 cursor-pointer"
                                        onMouseDown={() => { setSupplierId(s.id); setSearch(s.name); setOpen(false) }}>
                                        {s.name}
                                    </li>
                                ))}
                            {search.trim() && !suppliers.some(s => s.name.toLowerCase() === search.trim().toLowerCase()) && (
                                <li className="px-3 py-2 hover:bg-green-50 cursor-pointer text-green-700 font-semibold border-t"
                                    onMouseDown={handleAddSupplier}>
                                    + Agregar proveedor "{search.trim()}"
                                </li>
                            )}
                        </ul>
                    )}
                </div>

                <input type="text" placeholder="Nombre del producto *"
                    className="w-full border border-gray-300 rounded-lg p-2 mb-3"
                    value={name} onChange={(e) => setName(e.target.value)} />

                <input type="text" placeholder="Referencia *"
                    className="w-full border border-gray-300 rounded-lg p-2 mb-3"
                    value={reference} onChange={(e) => setReference(e.target.value)} />

                <div className="flex gap-3 mb-1">
                    <input type="text" placeholder="Precio de venta *"
                        className="w-full border border-gray-300 rounded-lg p-2"
                        value={salePrice} onChange={(e) => setSalePrice(formatCOP(e.target.value))} />
                    <input type="text" placeholder="Precio de costo *"
                        className="w-full border border-gray-300 rounded-lg p-2"
                        value={costPrice} onChange={(e) => setCostPrice(formatCOP(e.target.value))} />
                </div>

                {profitPercent !== null && (
                    <p className="text-green-600 text-sm font-semibold mb-3">
                        Ganancia: {profitPercent}%
                    </p>
                )}

                <select
                    className="w-full border border-gray-300 rounded-lg p-2 mb-3 text-gray-700"
                    value={clothingType}
                    onChange={handleClothingTypeChange}
                >
                    <option value="">Tipo de prenda *</option>
                    {clothingTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    <option value={NEW_CLOTHING_TYPE_OPTION}>+ Agregar nuevo tipo…</option>
                </select>

                <input type="text" placeholder="Código de barras (opcional)"
                    className="w-full border border-gray-300 rounded-lg p-2 mb-3"
                    value={barcode} onChange={(e) => setBarcode(e.target.value)} />

                <input type="text" placeholder="Código QR (opcional)"
                    className="w-full border border-gray-300 rounded-lg p-2 mb-3"
                    value={qrCode} onChange={(e) => setQrCode(e.target.value)} />

                <input type="text" placeholder="URL de foto (opcional)"
                    className="w-full border border-gray-300 rounded-lg p-2 mb-3"
                    value={photo} onChange={(e) => setPhoto(e.target.value)} />

                {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

                <div className="flex gap-3">
                    <button className="bg-gray-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-600" onClick={onClose}>Cancelar</button>
                    <button
                        className={`px-6 py-3 rounded-lg font-bold text-white transition-opacity ${loading ? 'bg-blue-400 opacity-60 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                        onClick={handleSave}
                        disabled={loading}
                    >
                        {loading ? 'Guardando...' : 'Guardar'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ProductModal
