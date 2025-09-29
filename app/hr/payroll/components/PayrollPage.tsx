'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FinanceTableSkeleton } from '@/components/ui/skeletons';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Search,
  FileText,
  Users,
  DollarSign,
  CreditCard,
} from 'lucide-react';
import { formatCurrency } from '@/lib/finance';
import { PayrollRecord, getPayrollRecords, getPayrollSummary } from '@/lib/payroll';
import { PayrollTable } from './PayrollTable';

interface PayrollSummaryResponse {
  status: string;
  message: string;
  summary: {
    total_payroll_records: number;
    total_employees: number;
    total_gross_pay: string;
    total_net_pay: string;
    total_deductions: number;
    status_breakdown: Array<{
      status: string;
      count: number;
      gross_pay: number;
      net_pay: number;
    }>;
    recent_payrolls: Array<{
      id: string;
      payroll_number: string;
      pay_period_start: string;
      pay_period_end: string;
      status: string;
      created_at: string;
    }>;
    period_filter: string | null;
    status_filter: string | null;
  };
}

export function PayrollPage() {
  const router = useRouter();
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [payrollSummary, setPayrollSummary] = useState<PayrollSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [payPeriodFilter, setPayPeriodFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const { toast } = useToast();

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "draft", label: "Draft" },
    { value: "approved", label: "Approved" },
    { value: "paid", label: "Paid" },
    { value: "cancelled", label: "Cancelled" },
  ];

  useEffect(() => {
    fetchPayrollData();
    fetchPayrollSummary();
  }, [statusFilter, payPeriodFilter, searchTerm, currentPage, rowsPerPage]);

  const fetchPayrollData = async () => {
    try {
      const params: any = {
        page: currentPage,
        per_page: rowsPerPage,
      };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (payPeriodFilter) params.pay_period = payPeriodFilter;
      if (searchTerm) params.search = searchTerm;
      
      const response = await getPayrollRecords(params);
      setPayrollRecords(response.payroll_records);
      setTotalPages(response.pagination?.last_page || 1);
      setTotalItems(response.total || 0);
    } catch (error) {
      console.error('Error fetching payroll data:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch payroll data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPayrollSummary = async () => {
    try {
      const params: any = {};
      if (payPeriodFilter) params.pay_period = payPeriodFilter;
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const response = await getPayrollSummary(params);
      setPayrollSummary(response);
    } catch (error) {
      console.error('Error fetching payroll summary:', error);
    }
  };



  const filteredPayrollRecords = payrollRecords.filter(record => {
    const matchesSearch = searchTerm === '' || 
      record.payroll_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${record.pay_period_start} - ${record.pay_period_end}`.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });



  const handleViewPayroll = (payroll: PayrollRecord) => {
    router.push(`/hr/payroll/${payroll.id}`);
  };

  const handleEditPayroll = (payroll: PayrollRecord) => {
    toast({
      title: "Edit Payroll",
      description: "Edit functionality available in individual payroll pages.",
    });
  };

  const handleDeletePayroll = (payroll: PayrollRecord) => {
    toast({
      title: "Delete Payroll",
      description: "Delete functionality would be implemented here.",
    });
  };

  const handleRefresh = () => {
    fetchPayrollData();
    fetchPayrollSummary();
  };

  if (loading) {
    return <FinanceTableSkeleton />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Payroll Management</h1>
        <p className="text-sm text-gray-600">
          Manage employee payroll records and payments
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payroll Records</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading || !payrollSummary ? (
                <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
              ) : (
                payrollSummary.summary.total_payroll_records
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Active payroll batches
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading || !payrollSummary ? (
                <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
              ) : (
                payrollSummary.summary.total_employees
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              In payroll system
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gross Pay</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading || !payrollSummary ? (
                <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" />
              ) : (
                formatCurrency(parseFloat(payrollSummary.summary.total_gross_pay))
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Total before deductions
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Pay</CardTitle>
            <CreditCard className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#E30040]">
              {loading || !payrollSummary ? (
                <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" />
              ) : (
                formatCurrency(parseFloat(payrollSummary.summary.total_net_pay))
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Final amount to employees
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Payroll Records Table */}
      <PayrollTable
        payrollRecords={filteredPayrollRecords}
        loading={loading}
        onViewPayroll={handleViewPayroll}
        onEditPayroll={handleEditPayroll}
        onDeletePayroll={handleDeletePayroll}
        search={searchTerm}
        onSearchChange={setSearchTerm}
        currentPage={currentPage}
        totalPages={totalPages}
        rowsPerPage={rowsPerPage}
        onPageChange={setCurrentPage}
        onRowsPerPageChange={setRowsPerPage}
        totalItems={totalItems}
        onRefresh={handleRefresh}
        onCreateNew={() => {}}
      />
    </div>
  );
}