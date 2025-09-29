"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FinanceDashboardSkeleton } from "@/components/ui/skeletons"
import { 
  Calculator, 
  BookOpen, 
  DollarSign, 
  TrendingUp, 
  FileText, 
  Banknote,
  BarChart3,
  CreditCard,
  PlusCircle,
  Users,
  Target
} from "lucide-react"
import { getChartOfAccounts, getJournalEntries, getBankAccounts, formatCurrency } from "@/lib/finance"
import { PermissionGuard } from "@/components/PermissionGuard"

export default function FinancePage() {
  const [stats, setStats] = useState({
    totalAccounts: 0,
    totalJournalEntries: 0,
    totalBankAccounts: 0,
    pendingEntries: 0,
    totalAssets: "0.00",
    totalLiabilities: "0.00",
    totalEquity: "0.00",
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch chart of accounts
        const accountsResponse = await getChartOfAccounts()
        const accounts = accountsResponse.accounts || []
        
        // Fetch journal entries
        const entriesResponse = await getJournalEntries()
        const entries = entriesResponse.data || []
        
        // Fetch bank accounts
        const bankAccountsResponse = await getBankAccounts()
        const bankAccounts = bankAccountsResponse.accounts || []

        // Calculate totals
        const assetAccounts = accounts.filter(acc => acc.account_type === 'asset')
        const liabilityAccounts = accounts.filter(acc => acc.account_type === 'liability')
        const equityAccounts = accounts.filter(acc => acc.account_type === 'equity')

        const totalAssets = assetAccounts.reduce((sum, acc) => sum + parseFloat(acc.current_balance || '0'), 0)
        const totalLiabilities = liabilityAccounts.reduce((sum, acc) => sum + parseFloat(acc.current_balance || '0'), 0)
        const totalEquity = equityAccounts.reduce((sum, acc) => sum + parseFloat(acc.current_balance || '0'), 0)

        const pendingEntries = entries.filter(entry => entry.status === 'pending').length

        setStats({
          totalAccounts: accounts.length,
          totalJournalEntries: entries.length,
          totalBankAccounts: bankAccounts.length,
          pendingEntries,
          totalAssets: totalAssets.toFixed(2),
          totalLiabilities: totalLiabilities.toFixed(2),
          totalEquity: totalEquity.toFixed(2),
        })
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const quickActions = [
    {
      title: "Create Journal Entry",
      description: "Record a new financial transaction",
      href: "/finance/journal-entries/create",
      icon: PlusCircle,
      variant: "default" as const,
      permission: "can_create_journal_entries"
    },
    {
      title: "View Chart of Accounts",
      description: "Manage your account structure",
      href: "/finance/chart-of-accounts",
      icon: BookOpen,
      variant: "outline" as const,
      permission: "can_view_chart_of_accounts"
    },
    {
      title: "Generate Reports",
      description: "View financial statements",
      href: "/finance/reports",
      icon: BarChart3,
      variant: "outline" as const,
      permission: "can_generate_financial_reports"
    },
    {
      title: "Bank Reconciliation",
      description: "Reconcile bank transactions",
      href: "/finance/bank-accounts",
      icon: CreditCard,
      variant: "outline" as const,
      permission: "can_reconcile_bank_accounts"
    },
  ]

  const navigationCards = [
    {
      title: "Chart of Accounts",
      description: "Manage your accounting structure",
      href: "/finance/chart-of-accounts",
      icon: BookOpen,
      count: stats.totalAccounts,
      permission: "can_view_chart_of_accounts"
    },
    {
      title: "Journal Entries",
      description: "Record and manage transactions",
      href: "/finance/journal-entries",
      icon: FileText,
      count: stats.totalJournalEntries,
      badge: stats.pendingEntries > 0 ? `${stats.pendingEntries} pending` : undefined,
      permission: "can_view_journal_entries"
    },
    {
      title: "General Ledger",
      description: "View detailed account activity",
      href: "/finance/general-ledger",
      icon: Calculator,
      permission: "can_view_general_ledger"
    },
    {
      title: "Trial Balance",
      description: "Verify accounting equation balance",
      href: "/finance/trial-balance",
      icon: TrendingUp,
      permission: "can_view_trial_balance"
    },
    {
      title: "Bank Accounts",
      description: "Manage bank accounts and reconciliation",
      href: "/finance/bank-accounts",
      icon: Banknote,
      count: stats.totalBankAccounts,
      permission: "can_view_bank_accounts"
    },
    {
      title: "Financial Reports",
      description: "Generate balance sheets and income statements",
      href: "/finance/reports",
      icon: BarChart3,
      permission: "can_generate_financial_reports"
    },
    {
      title: "Budgets",
      description: "Plan, track, and analyze your budgets",
      href: "/finance/budgets",
      icon: Target,
      permission: "can_view_budgets"
    },
  ]

  if (isLoading) {
    return <FinanceDashboardSkeleton />
  }

  return (
    <PermissionGuard permissions={["can_view_finance_dashboard_menu", "can_manage_system", "can_manage_company"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Finance & Accounting</h1>
            <p className="text-muted-foreground">
              Manage your financial data, journal entries, and generate reports
            </p>
          </div>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalAssets)}</div>
              <p className="text-xs text-muted-foreground">
                Current asset value
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Liabilities</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalLiabilities)}</div>
              <p className="text-xs text-muted-foreground">
                Current liability value
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Equity</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalEquity)}</div>
              <p className="text-xs text-muted-foreground">
                Current equity value
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Entries</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingEntries}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting posting
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Frequently used accounting functions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              {quickActions.map((action) => (
                <PermissionGuard key={action.href} permissions={[action.permission, "can_manage_system", "can_manage_company"]}>
                  <Link href={action.href}>
                    <Button variant={action.variant} className="w-full h-auto p-4 flex flex-col items-center gap-2">
                      <action.icon className="h-6 w-6" />
                      <div className="text-center">
                        <div className="font-medium">{action.title}</div>
                        <div className="text-xs text-muted-foreground">{action.description}</div>
                      </div>
                    </Button>
                  </Link>
                </PermissionGuard>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Navigation Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {navigationCards.map((card) => (
            <PermissionGuard key={card.href} permissions={[card.permission, "can_manage_system", "can_manage_company"]}>
              <Link href={card.href} className="block">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                    <card.icon className="h-6 w-6 text-muted-foreground mr-3" />
                    <div className="flex-1">
                      <CardTitle className="text-lg">{card.title}</CardTitle>
                      <CardDescription>{card.description}</CardDescription>
                    </div>
                    {card.count !== undefined && (
                      <div className="text-right">
                        <div className="text-2xl font-bold">{card.count}</div>
                      </div>
                    )}
                  </CardHeader>
                  {card.badge && (
                    <CardContent className="pt-0">
                      <Badge variant="secondary">{card.badge}</Badge>
                    </CardContent>
                  )}
                </Card>
              </Link>
            </PermissionGuard>
          ))}
        </div>

     
      </div>
    </PermissionGuard>
  )
}