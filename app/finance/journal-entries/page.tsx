"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { FinanceTableSkeleton } from "@/components/ui/skeletons"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye,
  Filter,
  CheckCircle,
  RotateCcw,
  FileText,
  Calendar
} from "lucide-react"
import { 
  financeApi,
  formatCurrency, 
  getStatusColor,
  JournalEntry
} from "@/lib/finance"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

export default function JournalEntriesPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const { toast } = useToast()

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "pending", label: "Pending" },
    { value: "posted", label: "Posted" },
    { value: "cancelled", label: "Cancelled" },
  ]

  useEffect(() => {
    fetchEntries()
  }, [currentPage, selectedStatus, dateFrom, dateTo, searchTerm])

  const fetchEntries = async () => {
    try {
      setIsLoading(true)
      const params: any = {
        page: currentPage,
        per_page: 15,
      }
      
      if (selectedStatus !== "all") {
        params.status = selectedStatus
      }
      if (dateFrom) {
        params.transaction_date_from = dateFrom
      }
      if (dateTo) {
        params.transaction_date_to = dateTo
      }
      if (searchTerm) {
        params.search = searchTerm
      }

      const response = await financeApi.getJournalEntries(params)
      setEntries(response.data || [])
      setTotalPages(response.last_page || 1)
      setTotalItems(response.total || 0)
    } catch (error) {
      console.error('Error fetching journal entries:', error)
      toast({
        title: "Error",
        description: "Failed to fetch journal entries. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handlePostEntry = async (entry: JournalEntry) => {
    if (!confirm(`Are you sure you want to post "${entry.reference}"?`)) {
      return
    }

    try {
      await financeApi.postJournalEntry(entry.id)
      toast({
        title: "Success",
        description: "Journal entry posted successfully.",
      })
      fetchEntries() // Refresh the list
    } catch (error) {
      console.error('Error posting entry:', error)
      toast({
        title: "Error",
        description: "Failed to post journal entry. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteEntry = async (entry: JournalEntry) => {
    if (!confirm(`Are you sure you want to delete "${entry.reference}"?`)) {
      return
    }

    try {
      await financeApi.deleteJournalEntry(entry.id)
      toast({
        title: "Success",
        description: "Journal entry deleted successfully.",
      })
      fetchEntries() // Refresh the list
    } catch (error) {
      console.error('Error deleting entry:', error)
      toast({
        title: "Error",
        description: "Failed to delete journal entry. Please try again.",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return <FinanceTableSkeleton />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Journal Entries</h1>
          <p className="text-muted-foreground">
            Record and manage financial transactions
          </p>
        </div>
        <Link href="/finance/journal-entries/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Entry
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by reference or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="w-48">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    <Filter className="h-4 w-4 mr-2" />
                    {statusOptions.find(status => status.value === selectedStatus)?.label}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48">
                  {statusOptions.map((status) => (
                    <DropdownMenuItem
                      key={status.value}
                      onClick={() => setSelectedStatus(status.value)}
                    >
                      {status.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="w-48">
              <Input
                type="date"
                placeholder="From Date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="w-48">
              <Input
                type="date"
                placeholder="To Date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entries Table */}
      <Card>
        <CardHeader>
          <CardTitle>Journal Entries</CardTitle>
          <CardDescription>
            {entries.length} entries
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Debit</TableHead>
                <TableHead>Credit</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-mono">{entry.reference}</TableCell>
                  <TableCell>{format(new Date(entry.transaction_date), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{entry.description}</div>
                      <div className="text-sm text-muted-foreground">
                        {entry.journal_entry_lines?.length || 0} line{(entry.journal_entry_lines?.length || 0) !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono">
                    {formatCurrency(entry.total_debit, 'KES')}
                  </TableCell>
                  <TableCell className="font-mono">
                    {formatCurrency(entry.total_credit, 'KES')}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={getStatusColor(entry.status)}>
                      {entry.status.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/finance/journal-entries/${entry.id}`}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        {entry.status === 'pending' && (
                          <>
                            <DropdownMenuItem asChild>
                              <Link href={`/finance/journal-entries/${entry.id}/edit`}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handlePostEntry(entry)}>
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Post Entry
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteEntry(entry)}>
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {entries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No journal entries found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
          </div>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
