"use client";

import React, { useState } from 'react';
import { useInventory } from '@/hooks/useInventory';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Plus, Search, Trash2, Edit2, AlertCircle } from 'lucide-react';
import { Product } from '@/types/inventory';
import { cn } from '@/lib/utils';

export default function InventoryPage() {
    const { products, loading, addProduct, updateProduct, deleteProduct } = useInventory();
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState<Partial<Product>>({
        name: '',
        category: '',
        manufacturer: '',
        batchNumber: '',
        price: 0,
        stock: 0,
        expiryDate: '',
        minStockLevel: 10
    });

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAddProduct = () => {
        setEditingId(null);
        setFormData({
            name: '',
            category: '',
            manufacturer: '',
            batchNumber: '',
            price: 0,
            stock: 0,
            expiryDate: '',
            minStockLevel: 10
        });
        setIsModalOpen(true);
    };

    const handleEditProduct = (product: Product) => {
        setEditingId(product.id);
        const { id, ...rest } = product;
        setFormData(rest);
        setIsModalOpen(true);
    };

    const handleDeleteProduct = (id: string) => {
        if (confirm('Are you sure you want to delete this product?')) {
            deleteProduct(id);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingId) {
            updateProduct({ ...formData, id: editingId } as Product);
        } else {
            addProduct(formData as Omit<Product, 'id'>);
        }
        setIsModalOpen(false);
    };

    if (loading) return <div className="p-8">Loading inventory...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Inventory</h1>
                    <p className="text-muted-foreground mt-1">Manage your medical stock and products.</p>
                </div>
                {isAdmin && (
                    <Button onClick={handleAddProduct} className="shadow-sm border border-border">
                        <Plus className="mr-2 h-4 w-4" /> Add Product
                    </Button>
                )}
            </div>

            <div className="flex items-center space-x-2 bg-white/50 dark:bg-slate-950/50 p-1 rounded-xl border border-white/20 backdrop-blur-sm max-w-md">
                <div className="pl-3 text-muted-foreground">
                    <Search className="h-5 w-5" />
                </div>
                <Input
                    placeholder="Search medicines..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 h-11"
                />
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/40 dark:bg-slate-950/40 backdrop-blur-md shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50/80 dark:bg-slate-900/80 text-xs uppercase font-semibold text-muted-foreground border-b border-slate-200 dark:border-slate-800">
                            <tr>
                                <th className="px-6 py-4">Product Name</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Batch No.</th>
                                <th className="px-6 py-4 text-right">Price</th>
                                <th className="px-6 py-4 text-right">Stock</th>
                                <th className="px-6 py-4">Status</th>
                                {isAdmin && <th className="px-6 py-4 text-center">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={isAdmin ? 7 : 6} className="px-6 py-12 text-center text-muted-foreground">
                                        No products found.
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => (
                                    <tr key={product.id} className="group hover:bg-white/60 dark:hover:bg-slate-800/60 transition-colors duration-150">
                                        <td className="px-6 py-4 font-medium text-foreground">{product.name}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-secondary text-xs font-medium text-secondary-foreground border border-border">
                                                {product.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground font-mono text-xs max-w-[100px] truncate" title={product.batchNumber}>{product.batchNumber}</td>
                                        <td className="px-6 py-4 text-right font-semibold text-foreground">₹{product.price.toFixed(2)}</td>
                                        <td className="px-6 py-4 text-right font-medium">{product.stock}</td>
                                        <td className="px-6 py-4">
                                            {product.stock <= product.minStockLevel ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-foreground border border-foreground font-bold">
                                                    Low Stock
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-transparent text-muted-foreground border border-border">
                                                    In Stock
                                                </span>
                                            )}
                                        </td>
                                        {isAdmin && (
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleEditProduct(product)}
                                                        className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDeleteProduct(product.id)}
                                                        className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                title={editingId ? 'Edit Product' : 'Add New Product'}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Product Name</label>
                            <Input
                                placeholder="E.g. Paracetamol"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
                            <Input
                                placeholder="E.g. Tablet"
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Batch Number</label>
                        <Input
                            placeholder="BATCH-001"
                            value={formData.batchNumber}
                            onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Price (₹)</label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Pack Size</label>
                            {/* No field in type yet, just UI filler or remove */}
                            <Input disabled placeholder="N/A" className="opacity-50" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Current Stock</label>
                            <Input
                                type="number"
                                placeholder="0"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Min. Alert Level</label>
                            <Input
                                type="number"
                                placeholder="10"
                                value={formData.minStockLevel}
                                onChange={(e) => setFormData({ ...formData, minStockLevel: parseInt(e.target.value) || 0 })}
                                required
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                            {editingId ? 'Update Product' : 'Add Product'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
