"use client";

import React from 'react';
import { useInventory } from '@/hooks/useInventory';
import { useTransactions } from '@/hooks/useTransactions';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

import { Package, AlertTriangle, IndianRupee, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Simple Card Component since I didn't create one earlier
function DashboardCard({ title, value, icon, description, className }: any) {
  return (
    <div className={`p-6 bg-card border rounded-xl shadow-sm ${className}`}>
      <div className="flex flex-row items-center justify-between space-y-0 pb-2">
        <h3 className="tracking-tight text-sm font-medium text-muted-foreground">{title}</h3>
        <div className="text-muted-foreground">{icon}</div>
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { products } = useInventory();
  const { transactions } = useTransactions();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const totalProducts = products.length;
  const lowStockItems = products.filter(p => p.stock <= p.minStockLevel).length;

  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  const todaysRevenue = transactions
    .filter(t => new Date(t.date).toDateString() === new Date().toDateString())
    .reduce((sum, t) => sum + t.total, 0);

  // Prepare chart data (Last 7 days)
  const chartData = transactions.reduce((acc: any[], t) => {
    const date = new Date(t.date).toLocaleDateString('en-US', { weekday: 'short' });
    const existing = acc.find(d => d.name === date);
    if (existing) {
      existing.total += t.total;
    } else {
      acc.push({ name: date, total: t.total });
    }
    return acc;
  }, []).slice(-7);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {isAdmin ? 'Admin Dashboard' : 'Staff Dashboard'}
        </h1>
        <p className="text-muted-foreground mt-1 text-lg">
          {isAdmin ? "Overview of your store's performance." : "Welcome back! Ready to process sales."}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {isAdmin && (
          <>
            <DashboardCard
              title="Total Revenue"
              value={`₹${totalRevenue.toFixed(2)}`}
              description="Lifetime revenue"
              icon={<IndianRupee className="h-5 w-5 text-foreground" />}
              className="bg-card text-card-foreground border-border shadow-sm"
            />
            <DashboardCard
              title="Today's Sales"
              value={`₹${todaysRevenue.toFixed(2)}`}
              description="Revenue generated today"
              icon={<TrendingUp className="h-5 w-5 text-foreground" />}
              className="bg-card text-card-foreground border-border shadow-sm"
            />
          </>
        )}
        <DashboardCard
          title="Total Products"
          value={totalProducts}
          description="Active items in inventory"
          icon={<Package className="h-5 w-5 text-foreground" />}
          className="bg-card text-card-foreground border-border shadow-sm"
        />
        <DashboardCard
          title="Low Stock Alert"
          value={lowStockItems}
          description="Items below minimum level"
          icon={<AlertTriangle className={cn("h-5 w-5", lowStockItems > 0 ? "text-foreground" : "text-muted-foreground")} />}
          className={cn(
            "bg-card text-card-foreground border-border shadow-sm transition-colors duration-300",
            lowStockItems > 0 && "ring-2 ring-foreground"
          )}
        />
      </div>

      {isAdmin ? (
        <div className="grid gap-6 md:grid-cols-7">
          <div className="col-span-4 rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden p-1">
            <div className="p-6">
              <h3 className="font-semibold text-lg tracking-tight mb-6">Revenue Overview</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#000000" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#000000" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `₹${value}`}
                      dx={-10}
                    />
                    <Tooltip
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: 'none', backgroundColor: '#ffffff', color: '#000000' }}
                    />
                    <Bar
                      dataKey="total"
                      fill="currentColor"
                      className="fill-primary"
                      radius={[4, 4, 0, 0]}
                      barSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="col-span-3 rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden p-1">
            <div className="p-6 h-full flex flex-col">
              <h3 className="font-semibold text-lg tracking-tight mb-6">Recent Transactions</h3>
              <div className="space-y-0 relative">
                {transactions.slice().reverse().slice(0, 5).map((t, i) => (
                  <div key={t.id} className="group flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors duration-200">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-foreground font-bold text-xs ring-4 ring-background">
                        {t.id.slice(0, 2)}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium leading-none">Order #{t.id.slice(0, 8)}</p>
                        <p className="text-xs text-muted-foreground">{new Date(t.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="font-semibold text-sm bg-secondary text-foreground px-2 py-1 rounded-md border border-border">
                      +₹{t.total.toFixed(2)}
                    </div>
                  </div>
                ))}
                {transactions.length === 0 && <div className="text-center py-10 text-muted-foreground">No transactions found</div>}
              </div>

              {transactions.length > 0 && (
                <div className="mt-auto pt-4 text-center">
                  <button className="text-xs text-primary font-medium hover:underline">View All Transactions</button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center rounded-xl border border-dashed bg-muted/50">
          <p className="text-muted-foreground">Detailed analytics are available to Administrators only.</p>
        </div>
      )}
    </div>
  );
}
