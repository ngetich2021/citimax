"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { PermissionGuard } from "@/components/PermissionGuard";
import { CreateTimeEntrySheet } from "./CreateTimeEntrySheet";
import { EditTimeEntrySheet } from "./EditTimeEntrySheet";
import { ViewTimeEntrySheet } from "./ViewTimeEntrySheet";
import { DeleteTimeEntryDialog } from "./DeleteTimeEntryDialog";
import { TimeManagementTable } from "./TimeManagementTable";

export interface TimeEntry {
  id: string;
  employee: string;
  date: string;
  hours: string;
  project: string;
  description: string;
  status: string;
}

export function TimeManagementPage() {
  const [loading, setLoading] = useState(false);
  const [createSheetOpen, setCreateSheetOpen] = useState(false);
  const [editSheetOpen, setEditSheetOpen] = useState(false);
  const [viewSheetOpen, setViewSheetOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTimeEntry, setSelectedTimeEntry] = useState<TimeEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const { toast } = useToast();

  // Mock data for time entries
  const [timeEntries] = useState<TimeEntry[]>([
    {
      id: "1",
      employee: "John Doe",
      date: "2023-06-01",
      hours: "8.0",
      project: "Project Alpha",
      description: "Development work",
      status: "approved"
    },
    {
      id: "2",
      employee: "Jane Smith",
      date: "2023-06-10",
      hours: "7.5",
      project: "Project Beta",
      description: "Testing phase",
      status: "submitted"
    },
    {
      id: "3",
      employee: "Robert Johnson",
      date: "2023-07-01",
      hours: "8.0",
      project: "Project Gamma",
      description: "Code review",
      status: "draft"
    }
  ]);

  const handleCreateSuccess = () => {
    toast({
      title: "Success",
      description: "Time entry created successfully.",
    });
  };

  const handleEditSuccess = () => {
    toast({
      title: "Success",
      description: "Time entry updated successfully.",
    });
  };

  const handleDeleteSuccess = () => {
    toast({
      title: "Success",
      description: "Time entry deleted successfully.",
    });
  };

  const handleViewTimeEntry = (timeEntry: TimeEntry) => {
    setSelectedTimeEntry(timeEntry);
    setViewSheetOpen(true);
  };

  const handleEditTimeEntry = (timeEntry: TimeEntry) => {
    setSelectedTimeEntry(timeEntry);
    setViewSheetOpen(false);
    setEditSheetOpen(true);
  };

  const handleDeleteTimeEntry = (timeEntry: TimeEntry) => {
    setSelectedTimeEntry(timeEntry);
    setDeleteDialogOpen(true);
  };

  const handleRefresh = () => {
    // Refresh logic would go here
    toast({
      title: "Refreshed",
      description: "Time entries refreshed.",
    });
  };

  return (
    <PermissionGuard permissions={["can_view_time_management_menu", "can_manage_system", "can_manage_company"]}>
      <div className="space-y-6">
        <div className="flex flex-col space-y-2">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Time Management</h1>
              <p className="text-muted-foreground">Track and manage employee working hours and attendance</p>
            </div>
            {/* <Button onClick={() => setCreateSheetOpen(true)}>Add Time Entry</Button> */}
          </div>
        </div>

        {/* Time Entries Table */}
        <TimeManagementTable
          timeEntries={timeEntries}
          loading={loading}
          onViewTimeEntry={handleViewTimeEntry}
          onEditTimeEntry={handleEditTimeEntry}
          onDeleteTimeEntry={handleDeleteTimeEntry}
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
        <CreateTimeEntrySheet
          open={createSheetOpen}
          onOpenChange={setCreateSheetOpen}
          onSuccess={handleCreateSuccess}
        />

        {/* View Sheet */}
        {/* <ViewTimeEntrySheet
          open={viewSheetOpen}
          onOpenChange={setViewSheetOpen}
          timeEntry={selectedTimeEntry}
          onEdit={handleEditTimeEntry}
        /> */}

        {/* Edit Sheet */}
        <EditTimeEntrySheet
          open={editSheetOpen}
          onOpenChange={setEditSheetOpen}
          onSuccess={handleEditSuccess}
          timeEntry={selectedTimeEntry}
        />

        {/* Delete Dialog */}
        <DeleteTimeEntryDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onSuccess={handleDeleteSuccess}
          timeEntry={selectedTimeEntry}
        />
      </div>
    </PermissionGuard>
  );
}