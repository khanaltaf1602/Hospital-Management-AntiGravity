"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, Package, Pill, LogOut, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItemProps {
    href: string;
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
}

const NavItem = ({ href, icon, label, isActive }: NavItemProps) => (
    <Link
        href={href}
        className={cn(
            "flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group text-sm font-medium relative overflow-hidden",
            isActive
                ? "bg-white text-black shadow-lg shadow-white/10"
                : "text-gray-400 hover:bg-gray-900 hover:text-white"
        )}
    >
        <span className={cn("transition-transform duration-300 group-hover:scale-110", isActive && "scale-110")}>{icon}</span>
        {label}
        {isActive && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-black/10 rounded-l-full" />}
    </Link>
);

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    // In a real app, use the hook. For now, we need to avoid hydration mismatches 
    // or circular dependency issues if useAuth uses context provided here.
    // However, since useAuth is simple localStorage wrapper, it's fine.

    // We'll read from localStorage directly for immediate redirect logic to avoid flicker,
    // or use the useAuth hook. Let's use useAuth but handle the loading state.

    // Actually, to keep it simple and avoid rewriting the whole provider logic:
    // We will just check if we are on login page.

    const isLoginPage = pathname === '/login';
    const [user, setUser] = React.useState<any>(null);
    const [isAuthenticated, setIsAuthenticated] = React.useState(false);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const checkAuth = () => {
            const userStr = localStorage.getItem('medistore_user');
            const userObj = userStr ? JSON.parse(userStr) : null;

            if (!userObj && !isLoginPage) {
                router.push('/login');
            } else if (userObj && isLoginPage) {
                router.push('/');
            }

            setUser(userObj);
            setIsAuthenticated(!!userObj);
            setLoading(false);
        };
        checkAuth();

        // Listen for storage events to sync tabs or updates
        window.addEventListener('storage', checkAuth);
        return () => window.removeEventListener('storage', checkAuth);
    }, [pathname, isLoginPage, router]);

    // Update active user state
    const handleLogout = () => {
        localStorage.removeItem('medistore_user');
        localStorage.removeItem('medistore_auth_token');
        router.push('/login');
    };

    if (loading) return null; // Or a loading spinner

    if (isLoginPage) {
        return <>{children}</>;
    }

    if (!isAuthenticated) {
        return null; // Will redirect in effect
    }

    const navItems = [
        { href: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { href: '/inventory', label: 'Inventory', icon: <Package size={20} /> },
        { href: '/pos', label: 'Point of Sale', icon: <ShoppingCart size={20} /> },
    ];

    if (user?.role === 'admin') {
        navItems.push({ href: '/users', label: 'Users', icon: <Users size={20} /> });
    }

    return (
        <div className="flex min-h-screen bg-background text-foreground animate-in fade-in duration-300">
            {/* Sidebar - Solid Black Base */}
            <aside className="fixed left-0 top-0 z-40 h-screen w-72 border-r border-gray-800 bg-black text-white px-4 py-8 hidden md:flex md:flex-col shadow-2xl">
                <div className="flex items-center gap-3 px-4 mb-12">
                    <div className="bg-white p-2.5 rounded-xl text-black shadow-lg shadow-white/10">
                        <Pill size={28} className="rotate-12" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white tracking-tight">
                            MediStore
                        </h1>
                        <p className="text-xs text-gray-400 font-medium tracking-wide">PREMIUM PHARMA</p>
                    </div>
                </div>

                <nav className="flex-1 space-y-2 px-2">
                    {navItems.map((item) => (
                        <NavItem
                            key={item.href}
                            href={item.href}
                            icon={item.icon}
                            label={item.label}
                            isActive={pathname === item.href}
                        />
                    ))}
                </nav>

                <div className="px-4 pb-4 space-y-4">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-900 rounded-xl transition-colors"
                    >
                        <LogOut size={18} />
                        Sign Out
                    </button>

                    <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
                        <p className="text-xs font-semibold text-gray-300">System Status</p>
                        <div className="flex items-center gap-2 mt-2">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            <span className="text-[10px] text-gray-400">Online & Syncing</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-72 p-8 overflow-y-auto bg-gray-50 text-black">
                {children}
            </main>
        </div>
    );
}
