"use client";

import React from 'react';
import { IoMdClose } from 'react-icons/io';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

// Define the props interface
interface RequestProps {
  setEditRequestOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

// Use the interface in the component
export default function EditRequest({ setEditRequestOpen }: RequestProps) {
  const handleCancel = () => {
    setEditRequestOpen(false);
  };

  return (
    <div className="fixed right-4 top-20 md:top-24 z-50 h-[80%] w-80 md:w-96 p-6 bg-white border border-gray-200 rounded-lg shadow-lg transform transition-transform duration-300 ease-in-out translate-x-0 hover:shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Edit Request Form</h2>
        <IoMdClose
          className="cursor-pointer text-gray-500 hover:text-gray-700 transition-colors duration-200"
          size={24}
          onClick={handleCancel}
        />
      </div>

      <p className="text-sm text-gray-600 mb-6">Please fill out the form below to update your request.</p>

      {/* Form */}
      <div className="max-w-md mx-auto">
        <form className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-sm font-medium text-gray-700">
              Amount
            </Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              placeholder="Enter amount"
              required
              min="0"
              step="0.01"
              className="w-full border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-sm font-medium text-gray-700">
              Reason
            </Label>
            <Textarea
              id="reason"
              name="reason"
              placeholder="Enter reason for request"
              required
              rows={5}
              className="w-full border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none"
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200 rounded-md py-2 font-medium"
          >
            update Request
          </Button>
        </form>
      </div>
    </div>
  );
}