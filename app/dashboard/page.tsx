"use client";
import { useEffect, useState } from "react";
import { DashboardSummaryCards } from "./components/dashboard-summary-cards";
import {
  fetchDashboardOverview,
  fetchSalesAnalytics,
  fetchFinancialAnalytics,
  fetchCustomerAnalytics,
  fetchInventoryAnalytics,
  DashboardOverview,
  fetchDashboardWidgets
} from "@/lib/dashboards";
import { Card } from "@/components/ui/card";
import { SalesOverviewWidget } from "./components/sales-overview-widget";
import { FinancialOverviewWidget } from "./components/financial-overview-widget";
import { CustomerOverviewWidget } from "./components/customer-overview-widget";
import { InventoryOverviewWidget } from "./components/inventory-overview-widget";
import { DateRangePicker } from "./components/date-range-picker";
import { PermissionGuard } from "@/components/PermissionGuard";

export default function DashboardPage() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<string>("last_30_days");
  const [dateRange, setDateRange] = useState<string>("");
  const [salesAnalytics, setSalesAnalytics] = useState<any>(null);
  const [financialAnalytics, setFinancialAnalytics] = useState<any>(null);
  const [customerAnalytics, setCustomerAnalytics] = useState<any>(null);
  const [inventoryAnalytics, setInventoryAnalytics] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      // Fetch all analytics in parallel
      const [sales, financial, customer, inventory, overviewData] = await Promise.all([
        fetchSalesAnalytics({ period, group_by: "day" }),
        fetchFinancialAnalytics({ period, group_by: "month" }),
        fetchCustomerAnalytics({ period, group_by: "month" }),
        fetchInventoryAnalytics({ period, group_by: "month" }),
        fetchDashboardOverview()
      ]);
      setSalesAnalytics(sales);
      setFinancialAnalytics(financial);
      setCustomerAnalytics(customer);
      setInventoryAnalytics(inventory);
      setOverview(overviewData);
      setLoading(false);
    }
    loadData();
  }, [period, dateRange]);

  return (
    <PermissionGuard permissions={["can_view_dashboard_menu", "can_manage_system", "can_manage_company"]}>
      <div className="container mx-auto py-4 px-4 sm:py-6 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
          <div className="flex gap-2 items-center">
            {/* Period selector (dropdown) */}
            <select
              className="border rounded px-2 py-1 text-sm"
              value={period}
              onChange={e => setPeriod(e.target.value)}
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="last_7_days">Last 7 Days</option>
              <option value="last_30_days">Last 30 Days</option>
              <option value="this_month">This Month</option>
              <option value="last_month">Last Month</option>
              <option value="this_quarter">This Quarter</option>
              <option value="this_year">This Year</option>
            </select>
            {/* Date range picker (optional, for custom range) */}
            {/* <DateRangePicker value={dateRange} onChange={setDateRange} /> */}
          </div>
        </div>


        {/* Main Overview Section */}
        {loading ? (
          <div className="text-center py-10 text-muted-foreground">Loading...</div>
        ) : !overview ? (
          <div className="text-center py-10 text-red-500">No dashboard overview data available.</div>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Overview</h2>
              <DashboardSummaryCards data={overview} />
            </div>

            {/* Grouped Metrics Section */}
            {(salesAnalytics && financialAnalytics && customerAnalytics && inventoryAnalytics) ? (
              <div className="mb-10">
                <h2 className="text-xl font-bold mb-4 text-gray-800">Key Metrics</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  {/* Sales Metrics */}
                  <Card className="p-6 bg-gradient-to-br from-orange-100 to-orange-200 shadow rounded-xl">
                    <div className="font-semibold mb-2 text-orange-900">Sales Metrics</div>
                    <div className="space-y-1 text-sm">
                      <div>Total Orders: <span className="font-bold">{Array.isArray(salesAnalytics?.revenue_trend) ? salesAnalytics.revenue_trend.reduce((sum: any, d: { orders: any; }) => sum + (d.orders || 0), 0).toLocaleString() : '0'}</span></div>
                      <div>Total Revenue: <span className="font-bold">KES {Array.isArray(salesAnalytics?.revenue_trend) ? salesAnalytics.revenue_trend.reduce((sum: any, d: { revenue: any; }) => sum + (d.revenue || 0), 0).toLocaleString() : '0'}</span></div>
                      <div>Avg Order Value: <span className="font-bold">KES {Array.isArray(salesAnalytics?.average_order_value) && salesAnalytics.average_order_value.length > 0 ? Math.round(salesAnalytics.average_order_value.reduce((sum: any, d: { avg_order_value: any; }) => sum + (d.avg_order_value || 0), 0) / salesAnalytics.average_order_value.length).toLocaleString() : '0'}</span></div>
                      <div>Paid Orders: <span className="font-bold">{Array.isArray(salesAnalytics?.order_status_breakdown) ? (salesAnalytics.order_status_breakdown.find((s: { status: string; }) => s.status === 'paid')?.order_count?.toLocaleString() || '0') : '0'}</span></div>
                      <div>Conversion Rate: <span className="font-bold">{overview?.sales_metrics?.conversion_rate != null ? overview.sales_metrics.conversion_rate : '-'}%</span></div>
                    </div>
                  </Card>
                  {/* Financial Metrics */}
                  <Card className="p-6 bg-gradient-to-br from-pink-100 to-pink-200 shadow rounded-xl">
                    <div className="font-semibold mb-2 text-pink-900">Financial Metrics</div>
                    <div className="space-y-1 text-sm">
                      <div>Total Payments: <span className="font-bold">KES {financialAnalytics?.cash_flow?.cash_in != null ? financialAnalytics.cash_flow.cash_in.toLocaleString() : '0'}</span></div>
                      <div>Total Expenses: <span className="font-bold">KES {financialAnalytics?.expense_breakdown?.total_expenses != null ? financialAnalytics.expense_breakdown.total_expenses.toLocaleString() : '0'}</span></div>
                      <div>Net Profit: <span className="font-bold">KES {financialAnalytics?.profit_loss?.net_profit != null ? financialAnalytics.profit_loss.net_profit.toLocaleString() : '0'}</span></div>
                      <div>Outstanding Amount: <span className="font-bold">KES {financialAnalytics?.accounts_receivable?.total_outstanding != null ? financialAnalytics.accounts_receivable.total_outstanding.toLocaleString() : '0'}</span></div>
                      <div>Outstanding Invoices: <span className="font-bold">{financialAnalytics?.accounts_receivable?.invoice_count != null ? financialAnalytics.accounts_receivable.invoice_count.toLocaleString() : '0'}</span></div>
                    </div>
                  </Card>
                  {/* Customer Metrics */}
                  <Card className="p-6 bg-gradient-to-br from-blue-100 to-teal-100 shadow rounded-xl">
                    <div className="font-semibold mb-2 text-blue-900">Customer Metrics</div>
                    <div className="space-y-1 text-sm">
                      <div>Total Customers: <span className="font-bold">{customerAnalytics?.customer_retention?.total_customers_with_orders != null ? customerAnalytics.customer_retention.total_customers_with_orders.toLocaleString() : '0'}</span></div>
                      <div>New Customers: <span className="font-bold">{customerAnalytics?.customer_acquisition?.total_new_customers != null ? customerAnalytics.customer_acquisition.total_new_customers.toLocaleString() : '0'}</span></div>
                      <div>Repeat Customers: <span className="font-bold">{customerAnalytics?.customer_retention?.repeat_customers != null ? customerAnalytics.customer_retention.repeat_customers.toLocaleString() : '0'}</span></div>
                      <div>Retention Rate: <span className="font-bold">{customerAnalytics?.customer_retention?.retention_rate != null ? customerAnalytics.customer_retention.retention_rate : '-' }%</span></div>
                    </div>
                  </Card>
                  {/* Inventory Metrics */}
                  <Card className="p-6 bg-gradient-to-br from-green-100 to-yellow-100 shadow rounded-xl">
                    <div className="font-semibold mb-2 text-green-900">Inventory Metrics</div>
                    <div className="space-y-1 text-sm">
                      <div>Total Products: <span className="font-bold">{inventoryAnalytics?.inventory_levels?.total_products != null ? inventoryAnalytics.inventory_levels.total_products.toLocaleString() : '0'}</span></div>
                      <div>Low Stock: <span className="font-bold">{inventoryAnalytics?.stock_alerts?.low_stock_count != null ? inventoryAnalytics.stock_alerts.low_stock_count.toLocaleString() : '0'}</span></div>
                      <div>Out of Stock: <span className="font-bold">{inventoryAnalytics?.stock_alerts?.out_of_stock_count != null ? inventoryAnalytics.stock_alerts.out_of_stock_count.toLocaleString() : '0'}</span></div>
                      <div>Inventory Value: <span className="font-bold">KES {inventoryAnalytics?.inventory_levels?.total_inventory_value != null ? inventoryAnalytics.inventory_levels.total_inventory_value.toLocaleString() : '0'}</span></div>
                      <div>Stock Health: <span className="font-bold">{inventoryAnalytics?.inventory_levels?.stock_health_score != null ? inventoryAnalytics.inventory_levels.stock_health_score : '-'}</span></div>
                    </div>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-red-500">Some dashboard metrics are missing or incomplete.</div>
            )}
          </>
        )}

        {/* Analytics Widgets Grid (placeholder) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
          <SalesOverviewWidget period={period} dateRange={dateRange} />
          <FinancialOverviewWidget period={period} />
          <CustomerOverviewWidget period={period} />
          <InventoryOverviewWidget period={period} />
        </div>

        {/* Recent Activity */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-2">Recent Activity</h2>
          <Card className="p-4 min-h-[120px] text-muted-foreground">Recent activity feed goes here</Card>
        </div>
      </div>
    </PermissionGuard>
  );
}