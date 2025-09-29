"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm, useFieldArray } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { 
  Plus, 
  Trash2, 
  ArrowLeft,
  AlertTriangle,
  CheckCircle
} from "lucide-react"
import { 
  createJournalEntry, 
  getChartOfAccounts, 
  formatCurrency, 
  ChartOfAccount, 
  JournalEntryLine 
} from "@/lib/finance"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import Link from "next/link"

interface JournalEntryFormData {
  reference: string
  entry_date: string
  description: string
  memo: string
  entry_type: string
  currency_code: string
  exchange_rate: number
  items: {
    chart_of_account_id: string
    debit_amount: number
    credit_amount: number
    description: string
  }[]
}

const entryTypes = [
  { value: "manual", label: "Manual Entry" },
  { value: "adjusting", label: "Adjusting Entry" },
  { value: "closing", label: "Closing Entry" },
]

export default function CreateJournalEntryPage() {
  const [accounts, setAccounts] = useState<ChartOfAccount[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [totalDebits, setTotalDebits] = useState(0)
  const [totalCredits, setTotalCredits] = useState(0)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<JournalEntryFormData>({
    defaultValues: {
      reference: "",
      entry_date: format(new Date(), 'yyyy-MM-dd'),
      description: "",
      memo: "",
      entry_type: "manual",
      currency_code: "KES",
      exchange_rate: 1.0,
      items: [
        { chart_of_account_id: "", debit_amount: 0, credit_amount: 0, description: "" },
        { chart_of_account_id: "", debit_amount: 0, credit_amount: 0, description: "" }
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  })

  const watchedItems = form.watch("items")

  useEffect(() => {
    fetchAccounts()
    generateReference()
  }, [])

  useEffect(() => {
    // Calculate totals whenever items change
    const debits = watchedItems.reduce((sum, item) => sum + (item.debit_amount || 0), 0)
    const credits = watchedItems.reduce((sum, item) => sum + (item.credit_amount || 0), 0)
    setTotalDebits(debits)
    setTotalCredits(credits)
  }, [watchedItems])

  const fetchAccounts = async () => {
    try {
      const response = await getChartOfAccounts({ is_active: true })
      setAccounts(response.accounts || [])
    } catch (error) {
      console.error('Error fetching accounts:', error)
      toast({
        title: "Error",
        description: "Failed to fetch chart of accounts. Please try again.",
        variant: "destructive",
      })
    }
  }

  const generateReference = () => {
    // Generate a reference number (you can make this more sophisticated)
    const date = new Date()
    const dateStr = format(date, 'yyyyMMdd')
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    const reference = `JE-${dateStr}-${randomNum}`
    form.setValue("reference", reference)
  }

  const addLineItem = () => {
    append({ chart_of_account_id: "", debit_amount: 0, credit_amount: 0, description: "" })
  }

  const removeLineItem = (index: number) => {
    if (fields.length > 2) {
      remove(index)
    }
  }

  const getAccountByID = (id: string) => {
    return accounts.find(acc => acc.id === id)
  }

  const isBalanced = () => {
    return Math.abs(totalDebits - totalCredits) < 0.01 // Allow for small rounding differences
  }

  const onSubmit = async (data: JournalEntryFormData) => {
    if (!isBalanced()) {
      toast({
        title: "Error",
        description: "Journal entry must be balanced. Total debits must equal total credits.",
        variant: "destructive",
      })
      return
    }

    // Validate that all line items have accounts selected
    const invalidItems = data.items.some(item => 
      !item.chart_of_account_id || (item.debit_amount === 0 && item.credit_amount === 0)
    )

    if (invalidItems) {
      toast({
        title: "Error",
        description: "All line items must have an account selected and either a debit or credit amount.",
        variant: "destructive",
      })
      return
    }

    try {
      setIsLoading(true)
      
      const entryData = {
        transaction_date: data.entry_date,
        reference: data.reference,
        description: data.description,
        status: 'pending',
        journal_entry_lines: data.items.map(item => ({
          chart_of_account_id: parseInt(item.chart_of_account_id),
          description: item.description,
          debit_amount: parseFloat(item.debit_amount.toString()) || 0,
          credit_amount: parseFloat(item.credit_amount.toString()) || 0,
        })),
      }

      await createJournalEntry(entryData)
      toast({
        title: "Success",
        description: "Journal entry created successfully.",
      })
      router.push('/finance/journal-entries')
    } catch (error) {
      console.error('Error creating journal entry:', error)
      toast({
        title: "Error",
        description: "Failed to create journal entry. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/finance/journal-entries">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Journal Entry</h1>
          <p className="text-muted-foreground">
            Record a new financial transaction
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Entry Header */}
          <Card>
            <CardHeader>
              <CardTitle>Entry Information</CardTitle>
              <CardDescription>
                Basic information about the journal entry
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="reference"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference Number</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="JE-20250728-001" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="entry_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Entry Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="entry_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Entry Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select entry type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {entryTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="currency_code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Currency</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select currency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="KES">KES</SelectItem>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="EUR">EUR</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Brief description of the transaction" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="memo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Memo (Optional)</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Additional notes or details" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Line Items */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Journal Entry Lines</CardTitle>
                  <CardDescription>
                    Add debit and credit entries for accounts
                  </CardDescription>
                </div>
                <Button type="button" onClick={addLineItem} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Line
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Account</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Debit</TableHead>
                    <TableHead>Credit</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field, index) => (
                    <TableRow key={field.id}>
                      <TableCell>
                        <FormField
                          control={form.control}
                          name={`items.${index}.chart_of_account_id`}
                          render={({ field }) => (
                            <FormItem>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="w-[250px]">
                                    <SelectValue placeholder="Select account" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {accounts.map((account) => (
                                    <SelectItem key={account.id} value={account.id}>
                                      {account.account_code} - {account.account_name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <FormField
                          control={form.control}
                          name={`items.${index}.description`}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input {...field} placeholder="Line description" />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <FormField
                          control={form.control}
                          name={`items.${index}.debit_amount`}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  step="0.01"
                                  {...field}
                                  onChange={(e) => {
                                    field.onChange(parseFloat(e.target.value) || 0)
                                    // Clear credit when debit is entered
                                    if (parseFloat(e.target.value) > 0) {
                                      form.setValue(`items.${index}.credit_amount`, 0)
                                    }
                                  }}
                                  placeholder="0.00"
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <FormField
                          control={form.control}
                          name={`items.${index}.credit_amount`}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  step="0.01"
                                  {...field}
                                  onChange={(e) => {
                                    field.onChange(parseFloat(e.target.value) || 0)
                                    // Clear debit when credit is entered
                                    if (parseFloat(e.target.value) > 0) {
                                      form.setValue(`items.${index}.debit_amount`, 0)
                                    }
                                  }}
                                  placeholder="0.00"
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        {fields.length > 2 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeLineItem(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Totals */}
              <div className="mt-4 flex justify-end">
                <div className="space-y-2 text-right">
                  <div className="flex justify-between gap-8">
                    <span>Total Debits:</span>
                    <span className="font-mono">{formatCurrency(totalDebits.toString())}</span>
                  </div>
                  <div className="flex justify-between gap-8">
                    <span>Total Credits:</span>
                    <span className="font-mono">{formatCurrency(totalCredits.toString())}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between gap-8 items-center">
                    <span className="font-medium">Difference:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono">{formatCurrency((totalDebits - totalCredits).toString())}</span>
                      {isBalanced() ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                  </div>
                  {!isBalanced() && (
                    <div className="text-sm text-red-600">
                      Entry must be balanced (debits = credits)
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Link href="/finance/journal-entries">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={isLoading || !isBalanced()}>
              {isLoading ? "Creating..." : "Create Entry"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
