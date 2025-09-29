"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { PermissionGuard } from "@/components/PermissionGuard";
import { CreateSalaryAdvanceSheet } from "./CreateSalaryAdvanceSheet";
import { EditSalaryAdvanceSheet } from "./EditSalaryAdvanceSheet";
import { ViewSalaryAdvanceSheet } from "./ViewSalaryAdvanceSheet";
import { DeleteSalaryAdvanceDialog } from "./DeleteSalaryAdvanceDialog";
import { SalaryAdvanceTable } from "./SalaryAdvanceTable";

interface SalaryAdvanceRequest {
  id: string;
  employee: string;
  amount: string;
  requestDate: string;
  reason: string;
  status: string;
}

export function SalaryAdvancePage() {
  const [loading, setLoading] = useState(false);
  const [createSheetOpen, setCreateSheetOpen] = useState(false);
  const [editSheetOpen, setEditSheetOpen] = useState(false);
  const [viewSheetOpen, setViewSheetOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSalaryAdvanceRequest, setSelectedSalaryAdvanceRequest] = useState<SalaryAdvanceRequest | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const { toast } = useToast();

  // Mock data for salary advance requests
  const [salaryAdvanceRequests] = useState<SalaryAdvanceRequest[]>([
    {
      id: "1",
      employee: "John Doe",
      amount: "KES 50,000",
      requestDate: "2023-06-01",
      reason: "Medical emergency",
      status: "approved"
    },
    {
      id: "2",
      employee: "Jane Smith",
      amount: "KES 30,000",
      requestDate: "2023-06-10",
      reason: "Family vacation",
      status: "pending"
    },
    {
      id: "3",
      employee: "Robert Johnson",
      amount: "KES 75,000",
      requestDate: "2023-07-01",
      reason: "Home renovation",
      status: "paid"
    }
  ]);

  const handleCreateSuccess = () => {
    toast({
      title: "Success",
      description: "Salary advance request created successfully.",
    });
  };

  const handleEditSuccess = () => {
    toast({
      title: "Success",
      description: "Salary advance request updated successfully.",
    });
  };

  const handleDeleteSuccess = () => {
    toast({
      title: "Success",
      description: "Salary advance request deleted successfully.",
    });
  };

  const handleViewSalaryAdvanceRequest = (salaryAdvanceRequest: SalaryAdvanceRequest) => {
    setSelectedSalaryAdvanceRequest(salaryAdvanceRequest);
    setViewSheetOpen(true);
  };

  const handleEditSalaryAdvanceRequest = (salaryAdvanceRequest: SalaryAdvanceRequest) => {
    setSelectedSalaryAdvanceRequest(salaryAdvanceRequest);
    setViewSheetOpen(false);
    setEditSheetOpen(true);
  };

  const handleDeleteSalaryAdvanceRequest = (salaryAdvanceRequest: SalaryAdvanceRequest) => {
    setSelectedSalaryAdvanceRequest(salaryAdvanceRequest);
    setDeleteDialogOpen(true);
  };

  const handleRefresh = () => {
    // Refresh logic would go here
    toast({
      title: "Refreshed",
      description: "Salary advance requests refreshed.",
    });
  };

  return (
    <PermissionGuard permissions={["can_view_salary_advance_menu", "can_manage_system", "can_manage_company"]}>
      <div className="space-y-6">
        <div className="flex flex-col space-y-2">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Salary Advance</h1>
              <p className="text-muted-foreground">Manage employee salary advance requests and approvals</p>
            </div>
            {/* <Button onClick={() => setCreateSheetOpen(true)}>Request Salary Advance</Button> */}
          </div>
        </div>

        {/* Salary Advance Requests Table */}
        <SalaryAdvanceTable
          salaryAdvanceRequests={salaryAdvanceRequests}
          loading={loading}
          onViewSalaryAdvance={handleViewSalaryAdvanceRequest}
          onEditSalaryAdvance={handleEditSalaryAdvanceRequest}
          onDeleteSalaryAdvance={handleDeleteSalaryAdvanceRequest}
          search={searchTerm}
          onSearchChange={setSearchTerm}
          currentPage={currentPage}
          totalPages={totalPages}
          rowsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onRowsPerPageChange={setRowsPerPage}
          totalItems={totalItems}
          onRefresh={handleRefresh}
          onCreateNew={() => setCreateSheetOpen(true)}
        />

        {/* Create Sheet */}
        <CreateSalaryAdvanceSheet
          open={createSheetOpen}
          onOpenChange={setCreateSheetOpen}
          onSuccess={handleCreateSuccess}
        />

        {/* View Sheet */}
        <ViewSalaryAdvanceSheet
          open={viewSheetOpen}
          onOpenChange={setViewSheetOpen}
          salaryAdvanceRequest={selectedSalaryAdvanceRequest}
          onEdit={handleEditSalaryAdvanceRequest}
        />

        {/* Edit Sheet */}
        <EditSalaryAdvanceSheet
          open={editSheetOpen}
          onOpenChange={setEditSheetOpen}
          onSuccess={handleEditSuccess}
          salaryAdvanceRequest={selectedSalaryAdvanceRequest}
        />

        {/* Delete Dialog */}
        <DeleteSalaryAdvanceDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onSuccess={handleDeleteSuccess}
          salaryAdvanceRequest={selectedSalaryAdvanceRequest}
        />
      </div>
    </PermissionGuard>
  );
}