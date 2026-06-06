import { useState } from "react";
import { useGetContacts, useCreateContact, useDeleteContact, getGetContactsQueryKey } from "@workspace/api-client-react";
import { Users, Phone, Trash2, Plus, UserCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  relationship: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
});

export default function Contacts() {
  const queryClient = useQueryClient();
  const { data: contacts, isLoading } = useGetContacts();
  const createMut = useCreateContact();
  const deleteMut = useDeleteContact();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", phone: "", relationship: "", email: "" },
  });

  const onSubmit = (data: z.infer<typeof contactSchema>) => {
    createMut.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetContactsQueryKey() });
        toast.success("Contact added");
        setOpen(false);
        form.reset();
      },
      onError: () => toast.error("Failed to add contact")
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Remove this contact?")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetContactsQueryKey() });
          toast.success("Contact removed");
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Emergency Contacts</h1>
          <p className="text-muted-foreground">People notified when you trigger SOS.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
              <Plus className="mr-2" size={18} /> Add Contact
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-card border-border">
            <DialogHeader>
              <DialogTitle>New Emergency Contact</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl><Input placeholder="Jane Doe" {...field} className="bg-background" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number *</FormLabel>
                    <FormControl><Input placeholder="+1 234 567 8900" {...field} className="bg-background" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="relationship" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Relationship</FormLabel>
                    <FormControl><Input placeholder="Sister, Friend..." {...field} className="bg-background" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email (Optional)</FormLabel>
                    <FormControl><Input placeholder="jane@example.com" type="email" {...field} className="bg-background" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="pt-4 flex justify-end">
                  <Button type="submit" disabled={createMut.isPending} className="font-bold">
                    {createMut.isPending ? "Saving..." : "Save Contact"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl bg-card/50" />)}
        </div>
      ) : contacts && contacts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contacts.map(contact => (
            <Card key={contact.id} className="bg-card/50 backdrop-blur border-border/50 group">
              <CardContent className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <UserCircle size={28} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight">{contact.name}</h3>
                    {contact.relationship && <p className="text-sm text-primary font-medium">{contact.relationship}</p>}
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <Phone size={14} /> {contact.phone}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0" onClick={() => handleDelete(contact.id)}>
                  <Trash2 size={18} />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground bg-card/20 rounded-xl border border-border/30 border-dashed flex flex-col items-center">
          <Users size={48} className="mb-4 opacity-50" />
          <p className="text-lg font-medium">No emergency contacts found.</p>
          <p className="text-sm mt-1">Add trusted people to notify them during an emergency.</p>
        </div>
      )}
    </div>
  );
}
