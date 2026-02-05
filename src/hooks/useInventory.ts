"use client";

import { useState, useEffect } from 'react';
import { Product } from '@/types/inventory';

const STORAGE_KEY = 'medistore_inventory';

const INITIAL_DATA: Product[] = [
    {
        id: '1',
        name: 'Paracetamol 500mg',
        batchNumber: 'B123',
        category: 'Analgesics',
        manufacturer: 'PharmaCorp',
        price: 5.00,
        stock: 100,
        expiryDate: '2027-12-31',
        minStockLevel: 20
    },
    {
        id: '2',
        name: 'Amoxicillin 250mg',
        batchNumber: 'B124',
        category: 'Antibiotics',
        manufacturer: 'HealthInc',
        price: 12.50,
        stock: 45,
        expiryDate: '2026-06-30',
        minStockLevel: 10
    }
];

export function useInventory() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                setProducts(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse inventory", e);
                setProducts(INITIAL_DATA);
            }
        } else {
            setProducts(INITIAL_DATA);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
        }
        setLoading(false);
    }, []);

    const saveToStorage = (newProducts: Product[]) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newProducts));
        setProducts(newProducts);
    };

    const addProduct = (product: Omit<Product, 'id'>) => {
        const newProduct = { ...product, id: crypto.randomUUID() };
        const newList = [...products, newProduct];
        saveToStorage(newList);
    };

    const updateProduct = (updatedProduct: Product) => {
        const newList = products.map(p => p.id === updatedProduct.id ? updatedProduct : p);
        saveToStorage(newList);
    };

    const deleteProduct = (id: string) => {
        const newList = products.filter(p => p.id !== id);
        saveToStorage(newList);
    };

    return {
        products,
        loading,
        addProduct,
        updateProduct,
        deleteProduct
    };
}
