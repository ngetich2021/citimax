"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Download, Edit, FileText, MoreHorizontal, Users, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { PayrollRecord, PayrollItem, payrollApi } from "@/lib/payroll";
import { formatCurrency } from "@/lib/finance";
import { EmployeePayrollTable } from "./components/EmployeePayrollTable";
import { PayrollApprovalDialog } from "./components/PayrollApprovalDialog";

export default function PayrollDetailPage() {
  const params = useParams();
  const router = useRouter();
  const payrollId = params.id as string;

  const [payrollRecord, setPayrollRecord] = useState<PayrollRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchPayrollRecord();
  }, [payrollId]);

  const fetchPayrollRecord = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await payrollApi.getPayrollRecord(payrollId);
      setPayrollRecord(response.payroll_record);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch payroll record');
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePayroll = async () => {
    if (!payrollRecord) return;
    
    try {
      const response = await payrollApi.approvePayrollRecord(payrollRecord.id);
      
      // Update the payroll record with the new approval status
      setPayrollRecord(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          status: response.payroll_record.status as 'draft' | 'approved' | 'paid' | 'cancelled',
          approved_at: response.payroll_record.approved_at,
          approved_by: response.payroll_record.approved_by,
        };
      });
      
      toast({
        title: "Success",
        description: "Payroll record approved successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to approve payroll record.",
        variant: "destructive",
      });
      throw error; // Re-throw so the dialog can handle loading state
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "draft":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Draft</Badge>;
      case "approved":
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Approved</Badge>;
      case "paid":
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Paid</Badge>;
      case "cancelled":
        return <Badge variant="secondary" className="bg-red-100 text-red-800">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E30040]"></div>
          <span className="ml-2">Loading payroll record...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">Error: {error}</div>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  if (!payrollRecord) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">Payroll record not found</div>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="hover:bg-gray-100"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {payrollRecord.payroll_number}
            </h1>
            <p className="text-sm text-gray-600">
              {payrollRecord.company?.name || 'Company Name'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(payrollRecord.status)}
          {payrollRecord.status.toLowerCase() === 'draft' && (
            <Button 
              size="sm" 
              onClick={() => setShowApprovalDialog(true)}
              className="bg-[#E30040] hover:bg-[#E30040]/90"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve
            </Button>
          )}
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          {payrollRecord.status.toLowerCase() === 'draft' && (
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{payrollRecord.employee_count}</div>
            <p className="text-xs text-muted-foreground">
              In this payroll batch
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gross Pay</CardTitle>
            <div className="h-4 w-4 text-green-600">₦</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(parseFloat(payrollRecord.total_gross_pay))}
            </div>
            <p className="text-xs text-muted-foreground">
              Total before deductions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deductions</CardTitle>
            <div className="h-4 w-4 text-red-600">₦</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(parseFloat(payrollRecord.total_deductions))}
            </div>
            <p className="text-xs text-muted-foreground">
              PAYE + NSSF + SHIF + Others
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Pay</CardTitle>
            <div className="h-4 w-4 text-blue-600">₦</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#E30040]">
              {formatCurrency(parseFloat(payrollRecord.total_net_pay))}
            </div>
            <p className="text-xs text-muted-foreground">
              Final amount to employees
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Payroll Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Payroll Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Pay Period</label>
                <p className="text-sm">
                  {format(new Date(payrollRecord.pay_period_start), 'MMM d, yyyy')} - {format(new Date(payrollRecord.pay_period_end), 'MMM d, yyyy')}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Pay Date</label>
                <p className="text-sm">
                  {format(new Date(payrollRecord.pay_date), 'MMM d, yyyy')}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Created</label>
                <p className="text-sm">
                  {format(new Date(payrollRecord.created_at), 'MMM d, yyyy')}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Last Modified</label>
                <p className="text-sm">
                  {format(new Date(payrollRecord.updated_at), 'MMM d, yyyy')}
                </p>
              </div>
            </div>

            {/* Approval Information */}
            {payrollRecord.approved_at && (
              <>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Approved Date</label>
                    <p className="text-sm">
                      {format(new Date(payrollRecord.approved_at), 'MMM d, yyyy HH:mm')}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Approved By</label>
                    <p className="text-sm">
                      {payrollRecord.approved_by || 'System'}
                    </p>
                  </div>
                </div>
              </>
            )}

            {payrollRecord.notes && (
              <>
                <Separator />
                <div>
                  <label className="text-sm font-medium text-gray-600">Notes</label>
                  <p className="text-sm mt-1">{payrollRecord.notes}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deduction Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">PAYE Tax</span>
              <span className="text-sm font-medium">
                {formatCurrency(parseFloat(payrollRecord.total_paye))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">NSSF</span>
              <span className="text-sm font-medium">
                {formatCurrency(parseFloat(payrollRecord.total_nssf))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">SHIF</span>
              <span className="text-sm font-medium">
                {formatCurrency(parseFloat(payrollRecord.total_shif))}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between font-medium">
              <span className="text-sm">Total Statutory</span>
              <span className="text-sm">
                {formatCurrency(
                  parseFloat(payrollRecord.total_paye) + 
                  parseFloat(payrollRecord.total_nssf) + 
                  parseFloat(payrollRecord.total_shif)
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Other Deductions</span>
              <span className="text-sm font-medium">
                {formatCurrency(
                  parseFloat(payrollRecord.total_deductions) - 
                  (parseFloat(payrollRecord.total_paye) + 
                   parseFloat(payrollRecord.total_nssf) + 
                   parseFloat(payrollRecord.total_shif))
                )}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold">
              <span className="text-sm">Total Deductions</span>
              <span className="text-sm">
                {formatCurrency(parseFloat(payrollRecord.total_deductions))}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employee Payroll Details */}
      <Card>
        <CardHeader>
          <CardTitle>Employee Payroll Details</CardTitle>
        </CardHeader>
        <CardContent>
          {payrollRecord.items && payrollRecord.items.length > 0 ? (
            <EmployeePayrollTable items={payrollRecord.items} />
          ) : (
            <div className="text-center py-8 text-gray-500">
              No employee payroll data available
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Approval Dialog */}
      {payrollRecord && (
        <PayrollApprovalDialog
          open={showApprovalDialog}
          onOpenChange={setShowApprovalDialog}
          payrollRecord={payrollRecord}
          onApprove={handleApprovePayroll}
        />
      )}
    </div>
  );
}