import React from 'react';
import { IoMdClose } from 'react-icons/io';
import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import * as XLSX from 'xlsx';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import Pay from './Form';

// Define the props interface
interface ApproveProps {
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

// Function to calculate Safaricom M-Pesa send tariff for 2025 (KES)
const getTransactionCost = (amount: number): number => {
  if (amount < 100) return 0;
  if (amount <= 500) return 13;
  if (amount <= 1000) return 13;
  if (amount <= 1500) return 23;
  if (amount <= 2500) return 27;
  if (amount <= 3500) return 28;
  if (amount <= 5000) return 28;
  if (amount <= 7500) return 43;
  if (amount <= 10000) return 50;
  if (amount <= 15000) return 66;
  if (amount <= 20000) return 77;
  if (amount <= 25000) return 86;
  if (amount <= 30000) return 91;
  if (amount <= 35000) return 98;
  if (amount <= 40000) return 103;
  if (amount <= 45000) return 108;
  if (amount <= 50000) return 113;
  return 113; // Cap for higher amounts
};

// Sample data without received field and default value of received == 'no'
const initialData = [
  {
    date: '2025-10-01',
    amount: 5000,
    voucherNo: '',
    mpesaCode: '',
    name: 'John Doe',
    approved: true,
  },
  {
    date: '2025-10-02',
    amount: 7500,
    voucherNo: 'V002',
    mpesaCode: 'STU789012',
    name: 'Jane Smith',
    approved: false,
  },
  {
    date: '2025-10-03',
    amount: 3200,
    voucherNo: 'V003',
    mpesaCode: 'VWX345678',
    name: 'Alice Johnson',
    approved: true,
  },
  {
    date: '2025-10-04',
    amount: 10000,
    voucherNo: 'V004',
    mpesaCode: 'YZA901234',
    name: 'Bob Williams',
    approved: false,
  },
  {
    date: '2025-10-05',
    amount: 2500,
    voucherNo: 'V005',
    mpesaCode: 'BCD567890',
    name: 'Emma Brown',
    approved: true,
  },
  {
    date: '2025-10-06',
    amount: 6800,
    voucherNo: 'V006',
    mpesaCode: 'EFG123456',
    name: 'Michael Davis',
    approved: true,
  },
  {
    date: '2025-10-07',
    amount: 4200,
    voucherNo: 'V007',
    mpesaCode: 'HIJ789012',
    name: 'Sarah Wilson',
    approved: false,
  },
  {
    date: '2025-10-08',
    amount: 8900,
    voucherNo: '',
    mpesaCode: '',
    name: 'David Clark',
    approved: true,
  },
  {
    date: '2025-10-09',
    amount: 3100,
    voucherNo: 'V009',
    mpesaCode: 'NOP901234',
    name: 'Laura Martinez',
    approved: false,
  },
  {
    date: '2025-10-10',
    amount: 5600,
    voucherNo: 'V010',
    mpesaCode: 'QRS567890',
    name: 'Chris Taylor',
    approved: true,
  },
];

export default function Approve({ setOpen }: ApproveProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [data, setData] = useState(initialData);
  const [pay, setPay] = useState(false);

  // handle pay
  const handlePay = () => {
    setPay(true);
  };

  // Handle approval toggle
  const handleToggleApprove = (index: number) => {
    setData((prevData) =>
      prevData.map((item, i) =>
        i === index ? { ...item, approved: !item.approved } : item
      )
    );
  };

  // Handle close button
  const handleClose = () => {
    setOpen(false);
  };

  // Handle download to Excel
  const handleDownloadExcel = () => {
    const exportData = filteredData.map((transaction) => ({
      Date: transaction.date,
      Name: transaction.name,
      Amount: transaction.amount,
      'Transaction Cost': getTransactionCost(transaction.amount),
      'Voucher No': transaction.voucherNo,
      'M-Pesa Code': transaction.mpesaCode,
      Approved: transaction.approved ? 'Approved' : 'Not Approved',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
    XLSX.writeFile(workbook, 'Petty_cash transactions.xlsx');
  };

  // Filter data based on search term
  const filteredData = data.filter((transaction) =>
    [transaction.name, transaction.voucherNo, transaction.mpesaCode].some((field) =>
      field.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <main className="fixed right-0 top-20 h-[80%] w-[90%] max-w-6xl border-2 border-indigo-300 p-4 overflow-y-auto z-50 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg shadow-xl">
      {/* Sticky Header with Title and Close */}
      <div className="sticky top-0 z-20 bg-gradient-to-r from-indigo-500 to-purple-500 p-4 rounded-t-lg shadow-md flex items-center justify-between mb-0">
        <h2 className="text-2xl font-bold text-white">Approve Transactions</h2>
        <Button
          onClick={handleClose}
          className="bg-red-600 hover:bg-red-700 text-white rounded-full p-2"
        >
          <IoMdClose size={24} />
        </Button>
      </div>

      {/* Sticky Search Bar and Download Button */}
      <div className="sticky top-20 z-10 bg-white border-b border-indigo-200 p-4 shadow-sm flex items-center justify-between">
        <Input
          type="text"
          placeholder="Search by name, voucher number, or M-Pesa code..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm border-2 border-indigo-400 focus:border-indigo-600 rounded-lg bg-white text-gray-800 placeholder-gray-400"
        />
        <Button
          onClick={handleDownloadExcel}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          Download Excel
        </Button>
      </div>

      {/* Table Contents */}
      <div className="container mx-auto py-6">
        <Table>
          <TableHeader>
            <TableRow className="bg-indigo-100">
              <TableHead className="text-indigo-800 font-semibold">Date</TableHead>
              <TableHead className="text-indigo-800 font-semibold">Name</TableHead>
              <TableHead className="text-indigo-800 font-semibold">Amount</TableHead>
              <TableHead className="text-indigo-800 font-semibold">Transaction Cost</TableHead>
              <TableHead className="text-indigo-800 font-semibold">Voucher No</TableHead>
              <TableHead className="text-indigo-800 font-semibold">M-Pesa Code</TableHead>
              <TableHead className="text-indigo-800 font-semibold">Approval</TableHead>
              <TableHead className="text-indigo-800 font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length > 0 ? (
              filteredData.map((transaction, index) => (
                <TableRow
                  key={index}
                  className="hover:bg-indigo-50 transition-colors duration-200"
                >
                  <TableCell className="text-gray-700">{transaction.date}</TableCell>
                  <TableCell className="text-gray-700">{transaction.name}</TableCell>
                  <TableCell className="text-gray-700">
                    {transaction.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-gray-700">
                    {getTransactionCost(transaction.amount).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-gray-700">{transaction.voucherNo}</TableCell>
                  <TableCell className="text-gray-700">{transaction.mpesaCode}</TableCell>
                  <TableCell>
                    {!transaction.approved ? (
                      <button
                        className="bg-green-400 p-2 rounded-md w-fit"
                        onClick={() => handleToggleApprove(index)}
                      >
                        Approve
                      </button>
                    ) : (
                      <p>Approved</p>
                    )}
                  </TableCell>
                  {transaction.approved && transaction.mpesaCode == '' && transaction.voucherNo == '' ? (
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handlePay()}>
                          pay
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                ) : null}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-gray-500">
                  No results found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {pay && <Pay setRequestOpen={setPay} />}
    </main>
  );
}