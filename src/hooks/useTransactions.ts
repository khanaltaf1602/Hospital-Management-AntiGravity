"use client";

import { useState, useEffect } from 'react';
import { CartItem } from './useCart';

export interface Transaction {
    id: string;
    date: string; // ISO string 2026-02-05T...
    total: number;
    items: CartItem[];
    paymentMethod: 'CASH' | 'CARD';
}

const STORAGE_KEY = 'medistore_transactions';

// Mock data for valid charts immediately
const MOCK_HISTORY: Transaction[] = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return {
        id: `mock-${i}`,
        date: date.toISOString(),
        total: Math.floor(Math.random() * 500) + 100,
        items: [],
        paymentMethod: 'CASH'
    };
});

export function useTransactions() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                setTransactions(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse transactions", e);
                setTransactions(MOCK_HISTORY);
            }
        } else {
            setTransactions(MOCK_HISTORY);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_HISTORY));
        }
    }, []);

    const addTransaction = (transaction: Omit<Transaction, 'id' | 'date'>) => {
        const newTransaction: Transaction = {
            ...transaction,
            id: crypto.randomUUID(),
            date: new Date().toISOString()
        };
        const newList = [...transactions, newTransaction];
        setTransactions(newList);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
    };

    return {
        transactions,
        addTransaction
    };
}
