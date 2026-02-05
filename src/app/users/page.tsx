"use client";

import React, { useState } from 'react';
import { useUsers, UserAccount } from '@/hooks/useUsers';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Shield, User, Trash2, Plus, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function UsersPage() {
    const { users, addUser, deleteUser, loading } = useUsers();
    const { user: currentUser } = useAuth();
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());

    const [formData, setFormData] = useState<{
        name: string;
        username: string;
        password: string;
        role: 'admin' | 'staff';
    }>({
        name: '',
        username: '',
        password: '',
        role: 'staff'
    });

    // Protect Route
    if (!currentUser || currentUser.role !== 'admin') {
        // In a real effect this would redirect, but for rendering safety:
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
                <Shield className="h-16 w-16 text-muted-foreground" />
                <h2 className="text-2xl font-bold">Access Denied</h2>
                <p className="text-muted-foreground">You do not have permission to view this page.</p>
                <Button onClick={() => router.push('/')}>Go to Dashboard</Button>
            </div>
        );
    }

    const togglePasswordVisibility = (id: string) => {
        setVisiblePasswords(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        try {
            addUser(formData);
            setIsModalOpen(false);
            setFormData({ name: '', username: '', password: '', role: 'staff' });
        } catch (error: any) {
            alert(error.message);
        }
    };

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this user?')) {
            try {
                deleteUser(id);
            } catch (error: any) {
                alert(error.message);
            }
        }
    };

    if (loading) return <div>Loading users...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">User Management</h1>
                    <p className="text-muted-foreground mt-1">Manage system access and roles.</p>
                </div>
                <Button onClick={() => setIsModalOpen(true)} className="shadow-sm border border-border">
                    <Plus className="mr-2 h-4 w-4" /> Add User
                </Button>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/40 dark:bg-slate-950/40 backdrop-blur-md shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50/80 dark:bg-slate-900/80 text-xs uppercase font-semibold text-muted-foreground border-b border-slate-200 dark:border-slate-800">
                            <tr>
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Username</th>
                                <th className="px-6 py-4">Password</th>
                                <th className="px-6 py-4">Role</th>
                                <th className="px-6 py-4">Created At</th>
                                <th className="px-6 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {users.map((u) => (
                                <tr key={u.id} className="group hover:bg-white/60 dark:hover:bg-slate-800/60 transition-colors">
                                    <td className="px-6 py-4 font-medium flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-foreground font-bold ring-1 ring-border">
                                            <User size={14} />
                                        </div>
                                        {u.name}
                                        {currentUser.username === u.username && <span className="text-xs text-muted-foreground ml-2">(You)</span>}
                                    </td>
                                    <td className="px-6 py-4 font-mono text-muted-foreground">{u.username}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs w-20 truncate">
                                                {visiblePasswords.has(u.id) ? u.password : '••••••••'}
                                            </span>
                                            <button
                                                onClick={() => togglePasswordVisibility(u.id)}
                                                className="text-muted-foreground hover:text-foreground transition-colors"
                                            >
                                                {visiblePasswords.has(u.id) ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={cn(
                                            "inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border",
                                            u.role === 'admin'
                                                ? "bg-foreground text-background border-foreground font-bold"
                                                : "bg-secondary text-secondary-foreground border-border"
                                        )}>
                                            {u.role === 'admin' ? <Shield className="w-3 h-3 mr-1" /> : null}
                                            {u.role.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-muted-foreground text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 text-center">
                                        {u.username !== 'admin' && currentUser.username !== u.username && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDelete(u.id)}
                                                className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                title="Add New User"
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Full Name</label>
                        <Input
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="John Doe"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Username</label>
                            <Input
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                                placeholder="johndoe"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Password</label>
                            <Input
                                type="password"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                placeholder="••••••"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Role</label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 border rounded-lg p-3 cursor-pointer hover:bg-slate-50 transition-colors flex-1">
                                <input
                                    type="radio"
                                    name="role"
                                    checked={formData.role === 'staff'}
                                    onChange={() => setFormData({ ...formData, role: 'staff' })}
                                />
                                <span className="font-medium">Staff</span>
                                <span className="text-xs text-muted-foreground ml-auto">POS & View Inventory</span>
                            </label>
                            <label className="flex items-center gap-2 border rounded-lg p-3 cursor-pointer hover:bg-slate-50 transition-colors flex-1">
                                <input
                                    type="radio"
                                    name="role"
                                    checked={formData.role === 'admin'}
                                    onChange={() => setFormData({ ...formData, role: 'admin' })}
                                />
                                <span className="font-medium">Admin</span>
                                <span className="text-xs text-muted-foreground ml-auto">Full Access</span>
                            </label>
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">
                            Create User
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
