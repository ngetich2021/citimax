"use client";

import React from "react";
import { IoMdClose } from "react-icons/io";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface RequestProps {
  setRequestOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function Pay({ setRequestOpen }: RequestProps) {
  const handleCancel = () => {
    setRequestOpen(false);
  };

  return (
    <div className="fixed top-24 right-0 z-50 flex h-[80%] w-full max-w-[24rem] flex-col bg-white p-6 shadow-2xl transition-transform duration-300 ease-in-out overflow-y-auto md:max-w-md lg:max-w-lg">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900 md:text-2xl">Payment Form</h2>
        <button
          onClick={handleCancel}
          className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors duration-200"
          aria-label="Close payment form"
        >
          <IoMdClose size={24} />
        </button>
      </div>

      {/* Description */}
      <p className="mb-6 text-sm text-gray-600 md:text-base">
        Please provide the voucher number or M-Pesa code to proceed with the payment.
      </p>

      {/* Transaction Info */}
      <div className="mb-8 rounded-lg bg-gray-50 p-4">
        <div className="grid grid-cols-1 gap-4 text-sm text-gray-700 md:grid-cols-2 md:text-base">
          <div>
            <p className="font-medium">Name:</p>
            <p>John Doe</p>
          </div>
          <div>
            <p className="font-medium">Amount:</p>
            <p>KES 5,000</p>
          </div>
          <div>
            <p className="font-medium">Transaction Cost:</p>
            <p>KES 28</p>
          </div>
          <div>
            <p className="font-medium">Date:</p>
            <p>21-10-2025</p>
          </div>
          <div className="md:col-span-2">
            <p className="font-medium">Approved By:</p>
            <p>Young Money</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form className="flex flex-1 flex-col space-y-6">
        <div className="space-y-2">
          <Label htmlFor="voucher" className="text-sm font-medium text-gray-700">
            Voucher Code
          </Label>
          <Input
            id="voucher"
            name="voucher"
            type="text"
            placeholder="Enter voucher code"
            className="w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 transition-all duration-200"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="mpesa" className="text-sm font-medium text-gray-700">
            M-Pesa Code
          </Label>
          <Input
            id="mpesa"
            name="mpesa"
            type="text"
            placeholder="Enter M-Pesa code"
            className="w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 transition-all duration-200"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="reason" className="text-sm font-medium text-gray-700">
            Reason for Payment
          </Label>
          <Textarea
            id="reason"
            name="reason"
            placeholder="Enter reason for payment"
            rows={5}
            className="w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none"
          />
        </div>

        {/* Submit Button (Non-Sticky) */}
        <Button
          type="submit"
          className="w-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200 rounded-md py-2.5 font-semibold"
        >
          Submit Payment
        </Button>
      </form>
    </div>
  );
}