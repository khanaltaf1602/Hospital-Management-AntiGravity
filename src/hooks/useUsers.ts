"use client";

import { useState, useEffect } from 'react';

export type UserRole = 'admin' | 'staff';

export interface UserAccount {
    id: string;
    name: string;
    username: string;
    password: string; // Storing plain text for demo purposes as per requirements
    role: UserRole;
    createdAt: string;
}

const STORAGE_KEY = 'medistore_users';

const DEFAULT_ADMIN: UserAccount = {
    id: 'admin-001',
    name: 'System Admin',
    username: 'admin',
    password: 'admin',
    role: 'admin',
    createdAt: new Date().toISOString()
};

export function useUsers() {
    const [users, setUsers] = useState<UserAccount[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                setUsers(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse users", e);
                initializeUsers();
            }
        } else {
            initializeUsers();
        }
        setLoading(false);
    }, []);

    const initializeUsers = () => {
        const initial = [DEFAULT_ADMIN];
        setUsers(initial);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    };

    const saveToStorage = (newUsers: UserAccount[]) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newUsers));
        setUsers(newUsers);
    };

    const addUser = (user: Omit<UserAccount, 'id' | 'createdAt'>) => {
        if (users.some(u => u.username === user.username)) {
            throw new Error('Username already exists');
        }
        const newUser: UserAccount = {
            ...user,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString()
        };
        const newList = [...users, newUser];
        saveToStorage(newList);
        return newUser;
    };

    const updateUser = (id: string, updates: Partial<Omit<UserAccount, 'id' | 'createdAt' | 'username'>>) => {
        const newList = users.map(u => u.id === id ? { ...u, ...updates } : u);
        saveToStorage(newList);
    };

    const deleteUser = (id: string) => {
        if (users.find(u => u.id === id)?.username === 'admin') {
            throw new Error('Cannot delete default admin');
        }
        const newList = users.filter(u => u.id !== id);
        saveToStorage(newList);
    };

    return {
        users,
        loading,
        addUser,
        updateUser,
        deleteUser
    };
}
