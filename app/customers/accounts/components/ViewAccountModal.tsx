"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  CreditCard, 
  Calendar, 
  User, 
  Building, 
  Phone, 
  Mail,
  MapPin,
  FileText
} from "lucide-react";
import { type CustomerAccountWithDetails } from "@/lib/customer-accounts";

interface ViewAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account: CustomerAccountWithDetails | null;
}

export function ViewAccountModal({ open, onOpenChange, account }: ViewAccountModalProps) {
  if (!account) return null;

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  // Format currency values
  const formatCurrency = (amount: string | null | undefined) => {
    if (!amount) return "N/A";
    const num = parseFloat(amount);
    return isNaN(num) ? "N/A" : `KES ${num.toLocaleString()}`;
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-2xl flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-600" />
            Account Details
          </SheetTitle>
          <SheetDescription>
            View detailed information about this customer account
          </SheetDescription>
        </SheetHeader>
        
        <ScrollArea className="flex-1 py-6">
          <div className="space-y-6">
            {/* Customer Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Customer Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Customer Name</p>
                  <p className="font-medium">
                    {account.customer?.business_name || account.customer?.name || "N/A"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{account.customer?.email || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{account.customer?.phone || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Customer Type</p>
                  <p className="font-medium">
                    {account.customer?.customer_type === "company" ? "Company" : "Individual"}
                  </p>
                </div>
              </div>
            </div>
            
            <Separator />
            
            {/* Account Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Account Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Account Number</p>
                  <p className="font-medium">{account.account_number}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <div>{getStatusBadge("approved")}</div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Credit Limit</p>
                  <p className="font-medium">
                    {formatCurrency(account.credit_required)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Credit Period</p>
                  <p className="font-medium">{account.credit_period_required || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Current Balance</p>
                  <p className="font-medium">
                    {formatCurrency(account.current_balance)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Currently Defaulted</p>
                  <p className="font-medium">
                    {account.currently_defaulted ? "Yes" : "No"}
                  </p>
                </div>
              </div>
            </div>
            
            <Separator />
            
            {/* Company Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Company Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Certificate Number</p>
                  <p className="font-medium">{account.certificate_of_incorporation_number || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Annual Turnover</p>
                  <p className="font-medium">
                    {formatCurrency(account.annual_turnover)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Credit Terms</p>
                  <p className="font-medium">{account.credit_terms || "N/A"}</p>
                </div>
              </div>
            </div>
            
            <Separator />
            
            {/* Directors */}
            {account.directors && account.directors.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Directors</h3>
                <div className="space-y-3">
                  {account.directors.map((director) => (
                    <div key={director.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 border rounded-lg">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Name</p>
                        <p className="font-medium">{director.name}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">ID/Passport</p>
                        <p className="font-medium">{director.id_passport_number}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">PIN</p>
                        <p className="font-medium">{director.pin || "N/A"}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{director.phone_number || "N/A"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <Separator />
            
            {/* Authorised Purchase Persons */}
            {account.authorised_purchase_persons && account.authorised_purchase_persons.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Authorised Purchase Persons</h3>
                <div className="space-y-3">
                  {account.authorised_purchase_persons.map((person) => (
                    <div key={person.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 border rounded-lg">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Name</p>
                        <p className="font-medium">{person.name}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{person.phone_number || "N/A"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <Separator />
            
            {/* Suppliers */}
            {account.suppliers && account.suppliers.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Suppliers</h3>
                <div className="space-y-3">
                  {account.suppliers.map((supplier) => (
                    <div key={supplier.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 border rounded-lg">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Name</p>
                        <p className="font-medium">{supplier.name}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Contact Person</p>
                        <p className="font-medium">{supplier.contact_person_name || "N/A"}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{supplier.phone_number || "N/A"}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Credit Limit</p>
                        <p className="font-medium">
                          {formatCurrency(supplier.credit_limit)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <Separator />
            
            {/* Bank Details */}
            {account.bank_details && account.bank_details.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Bank Details</h3>
                <div className="space-y-3">
                  {account.bank_details.map((bank) => (
                    <div key={bank.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-3 border rounded-lg">
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Bank Name</p>
                        <p className="font-medium">{bank.bank_name}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Branch</p>
                        <p className="font-medium">{bank.branch || "N/A"}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Account Number</p>
                        <p className="font-medium">{bank.account_number || "N/A"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <Separator />
            
            {/* Notes */}
            {account.notes && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Notes</h3>
                <p className="text-muted-foreground">{account.notes}</p>
              </div>
            )}
            
            {/* Created/Updated Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
              <div className="space-y-1">
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Created: {new Date(account.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Updated: {new Date(account.updated_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}