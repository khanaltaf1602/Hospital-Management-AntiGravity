"use client";

import React, { useState } from 'react';
import { useInventory } from '@/hooks/useInventory';
import { useCart } from '@/hooks/useCart';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';

import { useTransactions } from '@/hooks/useTransactions';

export default function POSPage() {
    const { products, updateProduct } = useInventory();
    const { cart, addToCart, removeFromCart, updateQuantity, clearCart, subtotal, tax, total } = useCart();
    const { addTransaction } = useTransactions();
    const [searchQuery, setSearchQuery] = useState('');
    const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

    const filteredProducts = products.filter(product =>
        (product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.category.toLowerCase().includes(searchQuery.toLowerCase())) &&
        product.stock > 0
    );

    const handleCheckout = (method: 'CASH' | 'CARD') => {
        // Deduct stock
        cart.forEach(item => {
            const originalProduct = products.find(p => p.id === item.id);
            if (originalProduct) {
                updateProduct({
                    ...originalProduct,
                    stock: originalProduct.stock - item.quantity
                });
            }
        });

        // Save Transaction
        addTransaction({
            total,
            items: cart,
            paymentMethod: method
        });

        // Show success or print receipt (Simulated here)
        setIsCheckoutModalOpen(false);
        clearCart();
        // In a real app, we might show a toast here
        // alert("Transaction Successful!");
    };

    return (
        <div className="h-[calc(100vh-4rem)] flex gap-6 animate-in fade-in duration-500">
            {/* Product Grid Section */}
            <div className="flex-1 flex flex-col gap-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">Point of Sale</h1>
                    <p className="text-muted-foreground">Select products to add to the bill.</p>
                </div>

                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Search by name, category, or generic..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 h-12 text-lg bg-white/50 backdrop-blur-sm border-white/20 shadow-sm"
                    />
                </div>

                <div className="flex-1 overflow-y-auto pr-2 pb-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {filteredProducts.map((product) => (
                            <button
                                key={product.id}
                                onClick={() => addToCart(product)}
                                disabled={product.stock === 0}
                                className={cn(
                                    "flex flex-col text-left p-4 rounded-2xl border transition-all duration-300 group",
                                    product.stock === 0
                                        ? "opacity-50 cursor-not-allowed bg-slate-100 border-slate-200"
                                        : "bg-white/40 dark:bg-slate-950/40 backdrop-blur-md border-white/20 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-blue-300/50"
                                )}
                            >
                                <div className="mb-3 h-12 w-12 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                    <Package size={20} />
                                </div>
                                <h3 className="font-semibold text-sm line-clamp-1 text-slate-900 dark:text-slate-100">{product.name}</h3>
                                <p className="text-xs text-muted-foreground mb-4">{product.category}</p>
                                <div className="flex items-center justify-between w-full mt-auto">
                                    <span className="font-bold text-lg text-slate-900 dark:text-white">₹{product.price.toFixed(2)}</span>
                                    <span className={cn(
                                        "text-[10px] px-2 py-1 rounded-full font-medium",
                                        product.stock < 10 ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"
                                    )}>
                                        {product.stock} Left
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Cart Section */}
            <div className="w-[400px] flex flex-col bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl overflow-hidden h-full">
                <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/30">
                    <h2 className="font-bold text-xl flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5 text-blue-600" />
                        Current Bill
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">Order #POS-{new Date().getTime().toString().slice(-6)}</p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 space-y-2">
                            <ShoppingCart size={48} className="mb-2" />
                            <p>Cart is empty</p>
                            <p className="text-xs">Scan or click products to add</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={item.id} className="flex gap-4 p-3 rounded-xl bg-white/50 border border-transparent hover:border-blue-100 transition-colors">
                                <div className="flex-1">
                                    <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">{item.name}</h4>
                                    <p className="text-xs text-muted-foreground mt-1">₹{item.price.toFixed(2)} x {item.quantity}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
                                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 hover:bg-white rounded-md transition-shadow shadow-sm">
                                            <Minus size={14} />
                                        </button>
                                        <span className="w-6 text-center text-xs font-mono font-medium">{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 hover:bg-white rounded-md transition-shadow shadow-sm">
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                    <div className="text-right min-w-[60px]">
                                        <p className="font-bold text-sm">₹{(item.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.id)}
                                        className="text-gray-400 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 bg-gray-50/50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-800 space-y-4">
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between text-muted-foreground">
                            <span>Subtotal</span>
                            <span>₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                            <span>Tax (10%)</span>
                            <span>₹{tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-xl pt-3 border-t border-gray-200 dark:border-gray-700 text-slate-900 dark:text-white">
                            <span>Total</span>
                            <span>₹{total.toFixed(2)}</span>
                        </div>
                    </div>

                    <Button
                        className="w-full h-12 text-lg shadow-xl shadow-blue-600/20"
                        disabled={cart.length === 0}
                        onClick={() => setIsCheckoutModalOpen(true)}
                    >
                        <CreditCard className="mr-2 h-5 w-5" /> Charge ₹{total.toFixed(2)}
                    </Button>
                </div>
            </div>

            <Modal
                title="Complete Payment"
                isOpen={isCheckoutModalOpen}
                onClose={() => setIsCheckoutModalOpen(false)}
            >
                <div className="space-y-6">
                    <div className="text-center py-8 bg-blue-50/50 rounded-2xl border border-blue-100">
                        <p className="text-muted-foreground mb-2 text-sm uppercase tracking-wide font-medium">Total Amount to Pay</p>
                        <div className="text-5xl font-extrabold text-blue-600">₹{total.toFixed(2)}</div>
                    </div>

                    <div className="space-y-3">
                        <Button className="w-full h-12 text-lg" onClick={() => handleCheckout('CASH')}>
                            Confirm Cash Payment
                        </Button>
                        <Button variant="outline" className="w-full h-12" onClick={() => handleCheckout('CARD')}>
                            Credit Card
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
