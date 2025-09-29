"use client";

import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Building, 
  FileText,
  Save,
  Loader2
} from "lucide-react";
import { DocumentForm, DocumentData } from "./DocumentForm";
import { type Customer, updateCustomer } from "@/lib/customers";
import { getDocuments, uploadDocument } from "@/lib/documents";

interface EditCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
  onSuccess: () => void;
}

export function EditCustomerModal({
  open,
  onOpenChange,
  customer,
  onSuccess,
}: EditCustomerModalProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [documents, setDocuments] = useState<DocumentData[]>([]);

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [status, setStatus] = useState("");
  const [customerType, setCustomerType] = useState("");
  const [preferredCommunication, setPreferredCommunication] = useState("");
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");

  // Load customer data when modal opens
  useEffect(() => {
    if (open && customer) {
      setName(customer.name || "");
      setEmail(customer.email || "");
      setPhone(customer.phone || "");
      setCompany(customer.company || "");
      setAddress(customer.address || "");
      setCity(customer.city || "");
      setState(customer.state || "");
      setCountry(customer.country || "");
      setPostalCode(customer.postal_code || "");
      setStatus(customer.status || "active");
      setCustomerType(customer.customer_type || "");
      setPreferredCommunication(customer.preferred_communication_channel || "");
      setNotes(() => {
        const notes = customer.notes as any;
        if (typeof notes === 'string') {
          return notes;
        } else if (Array.isArray(notes) && notes.length > 0) {
          // If notes is an array of objects, extract the note content
          return notes.map((note: any) => note.note_content || note).join('\n');
        } else {
          return "";
        }
      });
      
      // Handle tags - convert array to comma-separated string
      if (Array.isArray(customer.tags)) {
        setTags(customer.tags.join(", "));
      } else if (typeof customer.tags === "string") {
        setTags(customer.tags);
      } else {
        setTags("");
      }
      
      // Load existing documents
      loadCustomerDocuments(customer.id);
    } else {
      resetForm();
    }
  }, [open, customer]);

  const loadCustomerDocuments = async (customerId: string) => {
    try {
      const docs = await getDocuments("customer", customerId);
      // Convert to DocumentData format
      const formattedDocs = docs.map(doc => ({
        id: doc.id,
        document_name: doc.document_name,
        reference_number: doc.reference_number || undefined,
        expiry_date: doc.expiry_date || undefined,
        regulatory_body: doc.regulatory_body || undefined,
        other_information: doc.other_information || undefined,
        document_image: doc.document_image || undefined,
      }));
      setDocuments(formattedDocs);
    } catch (error) {
      console.error("Failed to load customer documents:", error);
      setDocuments([]);
    }
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setCompany("");
    setAddress("");
    setCity("");
    setState("");
    setCountry("");
    setPostalCode("");
    setStatus("active");
    setCustomerType("");
    setPreferredCommunication("");
    setNotes("");
    setTags("");
    setDocuments([]);
  };

  const validateForm = () => {
    if (!name.trim()) {
      toast({
        title: "Validation Error",
        description: "Customer name is required",
        variant: "destructive",
      });
      return false;
    }

    if (email && !email.includes("@")) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return false;
    }

    // Validate documents
    for (let i = 0; i < documents.length; i++) {
      const doc = documents[i];
      if (!doc.document_name.trim()) {
        toast({
          title: "Validation Error",
          description: `Document ${i + 1} name is required`,
          variant: "destructive",
        });
        return false;
      }
      
      // For new documents, file is required
      if (!doc.id && !doc.file) {
        toast({
          title: "Validation Error",
          description: `Document ${i + 1} file is required`,
          variant: "destructive",
        });
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!customer || !validateForm()) return;

    setIsSubmitting(true);
    try {
      // Convert tags string to array
      const tagsArray = tags
        .split(",")
        .map(tag => tag.trim())
        .filter(tag => tag !== "");

      const updateData = {
        name: name.trim(),
        email: email.trim() || null,
        phone: phone.trim() || null,
        address: address.trim() || null,
        city: city.trim() || null,
        state: state.trim() || null,
        country: country.trim() || null,
        postal_code: postalCode.trim() || null,
        status: status as "active" | "inactive" | "lead" | "churned",
        customer_type: customerType || null,
        preferred_communication_channel: preferredCommunication || null,
        notes: notes.trim() || null,
        tags: tagsArray.length > 0 ? tagsArray : null,
        // Include documents in the payload (only for existing documents)
        documents: documents
          .filter(doc => doc.id) // Only include existing documents
          .map(doc => ({
            id: doc.id,
            document_name: doc.document_name,
            reference_number: doc.reference_number || null,
            expiry_date: doc.expiry_date || null,
            regulatory_body: doc.regulatory_body || null,
            other_information: doc.other_information || null
          }))
      };

      await updateCustomer(customer.id, updateData);
      
      // Upload new documents
      await uploadCustomerDocuments(customer.id);

      toast({
        title: "Success! ✅",
        description: "Customer updated successfully",
      });

      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update customer",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const uploadCustomerDocuments = async (customerId: string) => {
    try {
      // Filter documents that have files (new documents)
      const newDocuments = documents.filter(doc => doc.file && !doc.id);
      
      // Upload each new document
      for (const doc of newDocuments) {
        if (doc.file) {
          // Get company ID from localStorage
          const companyId = localStorage.getItem("companyId") || "";
          
          if (!companyId) {
            throw new Error("Company ID is missing");
          }
          
          // Prepare document data for upload
          const documentData = {
            document_name: doc.document_name,
            reference_number: doc.reference_number || undefined,
            expiry_date: doc.expiry_date || undefined,
            regulatory_body: doc.regulatory_body || undefined,
            other_information: doc.other_information || undefined,
            documentable_type: "customer",
            documentable_id: customerId,
            document_image: doc.file,
            company_id: companyId,
          };
          
          // Upload the document
          await uploadDocument(documentData as any);
        }
      }
    } catch (error) {
      console.error("Failed to upload customer documents:", error);
      throw new Error("Failed to upload customer documents");
    }
  };
  
  if (!customer) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-2xl flex flex-col h-full">
        <SheetHeader className="border-b border-gray-200 pb-4">
          <SheetTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Edit Customer
          </SheetTitle>
          <SheetDescription>
            Update customer information and details for {customer.name}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-blue-600" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={status} onValueChange={setStatus} disabled={isSubmitting}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="lead">Lead</SelectItem>
                      <SelectItem value="churned">Churned</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customerType">Customer Type</Label>
                  <Select value={customerType || undefined} onValueChange={setCustomerType} disabled={isSubmitting}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select customer type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="individual">Individual</SelectItem>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="reseller">Reseller</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-green-600" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john.doe@example.com"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+254 700 123 456"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="preferredCommunication">Preferred Communication</Label>
                  <Select value={preferredCommunication || undefined} onValueChange={setPreferredCommunication} disabled={isSubmitting}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select preferred communication method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="phone">Phone</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-purple-600" />
                Address Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Street Address</Label>
                <Input
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Main Street"
                  disabled={isSubmitting}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Nairobi"
                    disabled={isSubmitting}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="state">State/Province</Label>
                  <Input
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Nairobi County"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Kenya"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input
                  id="postalCode"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="00100"
                  disabled={isSubmitting}
                  className="w-full md:w-1/3"
                />
              </div>
            </CardContent>
          </Card>

          {/* Document Upload - Replaced with DocumentForm */}
          <DocumentForm 
            documents={documents} 
            onChange={setDocuments} 
          />

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-orange-600" />
                Additional Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="VIP, Regular Customer, Wholesale"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional notes about this customer..."
                  disabled={isSubmitting}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <SheetFooter className="border-t border-gray-200 pt-4">
          <div className="flex justify-between w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-[#E30040] hover:bg-[#E30040]/90 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Update Customer
                </>
              )}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
