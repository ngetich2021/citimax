"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";

interface SalaryAdvanceRequest {
  id: string;
  employee: string;
  amount: string;
  requestDate: string;
  reason: string;
  status: string;
}

interface EditSalaryAdvanceSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  salaryAdvanceRequest: SalaryAdvanceRequest | null;
}

export function EditSalaryAdvanceSheet({ open, onOpenChange, onSuccess, salaryAdvanceRequest }: EditSalaryAdvanceSheetProps) {
  const [loading, setLoading] = useState(false);
  const [employee, setEmployee] = useState("");
  const [amount, setAmount] = useState("");
  const [requestDate, setRequestDate] = useState("");
  const [reason, setReason] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (salaryAdvanceRequest) {
      setEmployee(salaryAdvanceRequest.employee);
      setAmount(salaryAdvanceRequest.amount);
      setRequestDate(salaryAdvanceRequest.requestDate);
      setReason(salaryAdvanceRequest.reason);
    }
  }, [salaryAdvanceRequest]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onSuccess();
      onOpenChange(false);
      
      toast({
        title: "Success",
        description: "Salary advance request updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update salary advance request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Edit Salary Advance Request</SheetTitle>
          <SheetDescription>
            Update the details below to modify this salary advance request.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="employee">Employee</Label>
            <Input
              id="employee"
              value={employee}
              onChange={(e) => setEmployee(e.target.value)}
              placeholder="Select employee"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="requestDate">Request Date</Label>
            <Input
              id="requestDate"
              type="date"
              value={requestDate}
              onChange={(e) => setRequestDate(e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Brief reason for salary advance"
              required
            />
          </div>
          
          <SheetFooter className="mt-6">
            <SheetClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </SheetClose>
            <Button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update Request"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}