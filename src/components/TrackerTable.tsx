'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase/client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface Item {
  id: string;
  name: string;
  notes?: string;
  inserted_at?: string;
}

export default function TrackerTable({ type }: { type: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState('');
  const [notes, setNotes] = useState('');
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  useEffect(() => {
    fetchItems();

    // ✅ Poll every 2 seconds to simulate realtime
    const interval = setInterval(fetchItems, 2000);
    return () => clearInterval(interval);
  }, [type]);

  async function fetchItems() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { data, error } = await supabase
      .from('tracker_items')
      .select('*')
      .eq('type', type)
      .eq('user_id', userData.user.id)
      .order('inserted_at', { ascending: false });

    if (!error && data) setItems(data);
    setLoading(false);
  }

  async function addItem() {
    if (!newItem.trim()) return toast.error("Please enter a valid name.");
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { error } = await supabase
      .from('tracker_items')
      .insert([{ name: newItem, notes, type, user_id: userData.user.id }]);

    if (error) toast.error("Failed to add item.");
    else {
      toast.success(`${type} added successfully!`);
      setNewItem('');
      setNotes('');
      setAddDialogOpen(false);
    }
  }

  async function deleteItem(id: string) {
    const { error } = await supabase.from('tracker_items').delete().eq('id', id);
    if (error) toast.error("Failed to delete item.");
    else toast.warning(`${type} deleted successfully!`);
  }

  async function updateItem() {
    if (!editItem) return;
    const { error } = await supabase
      .from('tracker_items')
      .update({ name: editItem.name, notes: editItem.notes })
      .eq('id', editItem.id);

    if (error) toast.error("Failed to update item.");
    else {
      toast.success(`${type} updated successfully!`);
      setEditDialogOpen(false);
      setEditItem(null);
    }
  }

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="capitalize flex justify-between items-center">
          {type} Tracker
          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>Add {type}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New {type}</DialogTitle>
              </DialogHeader>
              <Input
                placeholder={`Name of ${type}`}
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
              />
              <Input
                placeholder="Notes (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <Button onClick={addItem}>Save</Button>
            </DialogContent>
          </Dialog>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="animate-spin h-6 w-6 text-gray-500" />
          </div>
        ) : items.length === 0 ? (
          <p className="text-center text-gray-500 py-6">No {type} found. Add your first one above!</p>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {items.map((item) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.notes || '-'}</TableCell>
                      <TableCell className="flex justify-end gap-2">
                        <Dialog open={editDialogOpen && editItem?.id === item.id} onOpenChange={setEditDialogOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline" onClick={() => { setEditItem(item); setEditDialogOpen(true); }}>
                              Edit
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit {type}</DialogTitle>
                            </DialogHeader>
                            <Input
                              value={editItem?.name || ''}
                              onChange={(e) => setEditItem({ ...editItem!, name: e.target.value })}
                              placeholder="Name"
                            />
                            <Input
                              value={editItem?.notes || ''}
                              onChange={(e) => setEditItem({ ...editItem!, notes: e.target.value })}
                              placeholder="Notes"
                            />
                            <Button onClick={updateItem}>Save Changes</Button>
                          </DialogContent>
                        </Dialog>
                        <Button size="sm" variant="destructive" onClick={() => deleteItem(item.id)}>
                          Delete
                        </Button>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
