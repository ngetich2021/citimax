"use client"

import React, { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import Request from './Request';
import Approve from './Approve';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import EditRequest from './EditRequest';

const data = [
  {
    date: "2025-10-04",
    amount: 10000,
    received: "yes",
    voucherNo: "V004",
    mpesaCode: "YZA901234",
    approval: "approved"
  },
  {
    date: "2025-10-02",
    amount: 7500,
    received: "cancelled",
    voucherNo: "V002",
    mpesaCode: "STU789012",
    approval: "notapproved"
  },
  {
    date: "2025-10-10",
    amount: 5600,
    received: "yes",
    voucherNo: "V010",
    mpesaCode: "QRS567890",
    approval: "approved"
  },
  {
    date: "2025-10-09",
    amount: 3100,
    received: "cancelled",
    voucherNo: "V009",
    mpesaCode: "NOP901234",
    approval: "notapproved"
  },
  {
    date: "2025-10-07",
    amount: 4200,
    received: "no",
    voucherNo: "V007",
    mpesaCode: "HIJ789012",
    approval: "notapproved"
  },
  {
    date: "2025-10-01",
    amount: 5000,
    received: "yes",
    voucherNo: "V001",
    mpesaCode: "QRS123456",
    approval: "approved"
  },
  {
    date: "2025-10-05",
    amount: 2500,
    received: "cancelled",
    voucherNo: "V005",
    mpesaCode: "BCD567890",
    approval: "notapproved"
  },
  {
    date: "2025-10-08",
    amount: 8900,
    received: "cancelled",
    voucherNo: "V008",
    mpesaCode: "KLM345678",
    approval: "notapproved"
  },
  {
    date: "2025-10-03",
    amount: 3200,
    received: "cancelled",
    voucherNo: "V003",
    mpesaCode: "VWX345678",
    approval: "notapproved"
  },
  {
    date: "2025-10-06",
    amount: 6800,
    received: "cancelled",
    voucherNo: "V006",
    mpesaCode: "EFG123456",
    approval: "notapproved"
  }
];

export default function Petty_cash() {
    const [isAdmin,setIsAdmin] = useState(true);
    const [available,setAvailable] = useState(true);
    const [requestOpen,setRequestOpen] = useState(false);
    const [editRequestOpen,setEditRequestOpen] = useState(false);
    const [open,setOpen] = useState(false);
    const [paid,setPaid] = useState(true);
    const [cancel,setCancel] = useState(false);

    // State for search input
  const [searchTerm, setSearchTerm] = useState("");

  // Filter data based on search term
  const filteredData = data.filter((transaction) =>
    Object.values(transaction).some((value) =>
      value
        .toString()
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    )
  );

  const handleRequest = () =>{
    setRequestOpen(true)
  }

   const handleEditRequest = () =>{
    setEditRequestOpen(true)
  }

   const handleApprove = () =>{
    setOpen(true)
  }
  return (
    <main className='w-full h-full'>

        {/* header */}

    <div className='flex items-center justify-between'>
       <h2 className='text-xl font-bold'>reports</h2>
       <div className='flex gap-2  text-xl font-bold'>
       <button 
       onClick={handleRequest}
       className='cursor-pointer capitalize border border-gray-300 bg-yellow-200 rounded-sm p-2'>
        request
        </button>
       {requestOpen && <Request setRequestOpen={setRequestOpen} /> }
       {isAdmin && <button onClick={handleApprove} className='text-white capitalize cursor-pointer border border-gray-300 bg-red-500 rounded-sm p-2'>approve</button> }
       {open&& <Approve setOpen={setOpen}/>}      
       </div>
    </div>
    <div className='border-b-2 border-red-500 w-full pt-2'/>

        {/* contents */}

    <div className='flex flex-col'>
        <h2 className='text-center text-xl font-bold py-4 capitalize'>my petty_cash account reports</h2>

            {/* no reports */}
    
    {!available && <h2 className='text-center text-sm py-4 '>not requested for any petty cash at the moment.
         Need ? <button
            onClick={handleRequest}
             className='cursor-pointer capitalize border border-gray-300 bg-yellow-200 rounded-sm p-2'>request</button></h2> }
    
    {/* table */}

    {available && 

    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Transaction Records</h1>

      {/* Search Input */}
      <div className="mb-4">
        <Input
          type="text"
          placeholder="Search transactions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Table */}
      <Table>
      <TableHeader>
        <TableRow>
          <TableHead>#</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Received</TableHead>
          <TableHead>Voucher No</TableHead>
          <TableHead>M-Pesa Code</TableHead>
          <TableHead>Approval</TableHead>
          <TableHead>Cancel</TableHead> 
          <TableHead>Actions</TableHead> 
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredData.length > 0 ? (
          filteredData.map((transaction, index) => (
            <TableRow key={index}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{transaction.date}</TableCell>
              <TableCell>{transaction.amount.toLocaleString()}</TableCell>
              <TableCell>{transaction.received}</TableCell>
              <TableCell>{transaction.voucherNo}</TableCell>
              <TableCell>{transaction.mpesaCode}</TableCell>
              <TableCell>{transaction.approval}</TableCell>
              {/* if paid in no canceling */}
              {transaction.received=='no'&&'cancelled' ? 
              <TableCell>
                <Button variant="outline" className='bg-red-600 text-white'>Cancel</Button>
              </TableCell>
              : ''}

                {/* if paid in not more actions */}

              { transaction.received === 'no' ? (
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleEditRequest()}>
                            Edit
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      {editRequestOpen && <EditRequest setEditRequestOpen={setEditRequestOpen} />}
                    </TableCell>
                  ) : null
                }
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={8} className="text-center">
              No results found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
    </div>}
    </div>
    

    </main>
  )
}

