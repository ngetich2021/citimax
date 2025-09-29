"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { PermissionGuard } from "@/components/PermissionGuard";
import { CreateLeaveRequestSheet } from "./CreateLeaveRequestSheet";
import { EditLeaveRequestSheet } from "./EditLeaveRequestSheet";
import { ViewLeaveRequestSheet } from "./ViewLeaveRequestSheet";
import { DeleteLeaveRequestDialog } from "./DeleteLeaveRequestDialog";
import { LeaveManagementTable } from "./LeaveManagementTable";

interface LeaveRequest {
  id: string;
  employee: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
}

export function LeaveManagementPage() {
  const [loading, setLoading] = useState(false);
  const [createSheetOpen, setCreateSheetOpen] = useState(false);
  const [editSheetOpen, setEditSheetOpen] = useState(false);
  const [viewSheetOpen, setViewSheetOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedLeaveRequest, setSelectedLeaveRequest] = useState<LeaveRequest | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const { toast } = useToast();

  // Mock data for leave requests
  const [leaveRequests] = useState<LeaveRequest[]>([
    {
      id: "1",
      employee: "John Doe",
      leaveType: "Annual Leave",
      startDate: "2023-06-01",
      endDate: "2023-06-05",
      reason: "Family vacation",
      status: "approved"
    },
    {
      id: "2",
      employee: "Jane Smith",
      leaveType: "Sick Leave",
      startDate: "2023-06-10",
      endDate: "2023-06-12",
      reason: "Medical appointment",
      status: "pending"
    },
    {
      id: "3",
      employee: "Robert Johnson",
      leaveType: "Maternity Leave",
      startDate: "2023-07-01",
      endDate: "2023-09-30",
      reason: "Childbirth",
      status: "approved"
    }
  ]);

  const handleCreateSuccess = () => {
    toast({
      title: "Success",
      description: "Leave request created successfully.",
    });
  };

  const handleEditSuccess = () => {
    toast({
      title: "Success",
      description: "Leave request updated successfully.",
    });
  };

  const handleDeleteSuccess = () => {
    toast({
      title: "Success",
      description: "Leave request deleted successfully.",
    });
  };

  const handleViewLeaveRequest = (leaveRequest: LeaveRequest) => {
    setSelectedLeaveRequest(leaveRequest);
    setViewSheetOpen(true);
  };

  const handleEditLeaveRequest = (leaveRequest: LeaveRequest) => {
    setSelectedLeaveRequest(leaveRequest);
    setViewSheetOpen(false);
    setEditSheetOpen(true);
  };

  const handleDeleteLeaveRequest = (leaveRequest: LeaveRequest) => {
    setSelectedLeaveRequest(leaveRequest);
    setDeleteDialogOpen(true);
  };

  const handleRefresh = () => {
    // Refresh logic would go here
    toast({
      title: "Refreshed",
      description: "Leave requests refreshed.",
    });
  };

  return (
    <PermissionGuard permissions={["can_view_leave_management_menu", "can_manage_system", "can_manage_company"]}>
      <div className="space-y-6">
        <div className="flex flex-col space-y-2">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Leave Management</h1>
              <p className="text-muted-foreground">Manage employee leave requests and approvals</p>
            </div>
            {/* <Button onClick={() => setCreateSheetOpen(true)}>Request Leave</Button> */}
          </div>
        </div>

        {/* Leave Requests Table */}
        <LeaveManagementTable
          leaveRequests={leaveRequests}
          loading={loading}
          onViewLeaveRequest={handleViewLeaveRequest}
          onEditLeaveRequest={handleEditLeaveRequest}
          onDeleteLeaveRequest={handleDeleteLeaveRequest}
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
        <CreateLeaveRequestSheet
          open={createSheetOpen}
          onOpenChange={setCreateSheetOpen}
          onSuccess={handleCreateSuccess}
        />

        {/* View Sheet */}
        <ViewLeaveRequestSheet
          open={viewSheetOpen}
          onOpenChange={setViewSheetOpen}
          leaveRequest={selectedLeaveRequest}
          onEdit={handleEditLeaveRequest}
        />

        {/* Edit Sheet */}
        <EditLeaveRequestSheet
          open={editSheetOpen}
          onOpenChange={setEditSheetOpen}
          onSuccess={handleEditSuccess}
          leaveRequest={selectedLeaveRequest}
        />

        {/* Delete Dialog */}
        <DeleteLeaveRequestDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onSuccess={handleDeleteSuccess}
          leaveRequest={selectedLeaveRequest}
        />
      </div>
    </PermissionGuard>
  );
}