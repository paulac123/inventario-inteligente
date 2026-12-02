import { useState, useEffect } from 'react'
import { createExpense } from '../services/expenseService'
import getCategories from '../services/categoryService'
import getPaymentMethods from '../services/paymentMethodService'
import { getDebts } from '../services/debtService'

const ExpenseModal = ({ onClose, onSuccess }) => {
    const [amount, setAmount] = useState('')
    const [description, setDescription] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [categories, setCategories] = useState([])
    const [search, setSearch] = useState('')
    const [open, setOpen] = useState(false)
    const [paymentMethodId, setPaymentMethodId] = useState('')
    const [paymentMethods, setPaymentMethods] = useState([])
    const [pmSearch, setPmSearch] = useState('')
    const [pmOpen, setPmOpen] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [debts, setDebts] = useState([])
    const [debtId, setDebtId] = useState('')

    useEffect(() => {
        getCategories('expense').then(setCategories)
        getPaymentMethods().then(setPaymentMethods)
        getDebts().then(d => setDebts(d.filter(x => x.is_active)))
    }, [])

    const formatCOP = (value) => {
        const num = value.replace(/\D/g, '')
        return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    }
    const parseCOP = (value) => parseFloat(value.replace(/\./g, '')) || 0

    const handleSave = async () => {
        if (loading) return
        if (!categoryId || !paymentMethodId || !amount) {
            setError('Debes completar categoría, forma de pago y valor.')
            return
        }
        try {
            setLoading(true)
            setError('')
            await createExpense({ amount: parseCOP(amount), description, category_id: categoryId, payment_method_id: paymentMethodId, debt_id: debtId ? parseInt(debtId) : null })
            onSuccess()
            onClose()
        } catch {
            setError('Ocurrió un error al guardar. Intenta de nuevo.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
                <h1>Nuevo Gasto</h1>
                <div className="relative mb-3">
                    <input type="text" placeholder="Buscar categoría..."
                        className="w-full border border-gray-300 rounded-lg p-2"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setCategoryId('') }}
                        onFocus={() => setOpen(true)}
                        onBlur={() => setTimeout(() => setOpen(false), 150)}
                    />
                    {open && (
                        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-lg max-h-48 overflow-y-auto shadow-lg">
                            {categories
                                .filter(cat => cat.name.toLowerCase().includes(search.toLowerCase()))
                                .map(cat => (
                                    <li key={cat.id} className="px-3 py-2 hover:bg-blue-50 cursor-pointer"
                                        onMouseDown={() => { setCategoryId(cat.id); setSearch(cat.name); setOpen(false) }}>
                                        {cat.name}
                                    </li>
                                ))}
                        </ul>
                    )}
                </div>
                <div className="relative mb-3">
                    <input type="text" placeholder="Forma de pago..."
                        className="w-full border border-gray-300 rounded-lg p-2"
                        value={pmSearch}
                        onChange={(e) => { setPmSearch(e.target.value); setPaymentMethodId('') }}
                        onFocus={() => setPmOpen(true)}
                        onBlur={() => setTimeout(() => setPmOpen(false), 150)}
                    />
                    {pmOpen && (
                        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-lg max-h-48 overflow-y-auto shadow-lg">
                            {paymentMethods
                                .filter(pm => pm.name.toLowerCase().includes(pmSearch.toLowerCase()))
                                .map(pm => (
                                    <li key={pm.id} className="px-3 py-2 hover:bg-blue-50 cursor-pointer"
                                        onMouseDown={() => { setPaymentMethodId(pm.id); setPmSearch(pm.name); setPmOpen(false) }}>
                                        {pm.name}
                                    </li>
                                ))}
                        </ul>
                    )}
                </div>
                <input type="text" placeholder="Valor" className="w-full border border-gray-300 rounded-lg p-2 mb-3" value={amount} onChange={(e) => setAmount(formatCOP(e.target.value))} />
                <input type="text" placeholder="Descripción (opcional)" className="w-full border border-gray-300 rounded-lg p-2 mb-3" value={description} onChange={(e) => setDescription(e.target.value)} />
                {debts.length > 0 && (
                    <div className="mb-3">
                        <select
                            className="w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-700"
                            value={debtId}
                            onChange={(e) => setDebtId(e.target.value)}>
                            <option value="">Este gasto no abona a ninguna deuda</option>
                            {debts.map(d => (
                                <option key={d.id} value={d.id}>
                                    Abonar a: {d.name} — pendiente ${Math.round(d.remaining).toLocaleString('es-CO')}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                <button className="bg-gray-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-600" onClick={onClose}>Cancelar</button>
                <button
                    className={`px-6 py-3 rounded-lg font-bold text-white transition-opacity ${loading ? 'bg-red-300 opacity-60 cursor-not-allowed' : 'bg-red-500 hover:bg-red-600'}`}
                    onClick={handleSave}
                    disabled={loading}
                >
                    {loading ? 'Guardando...' : 'Guardar'}
                </button>
            </div>
        </div>
    )
}

export default ExpenseModal
