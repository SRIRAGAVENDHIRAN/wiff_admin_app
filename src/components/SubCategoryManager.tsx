import { useState } from "react";
import { Plus, Edit, Trash2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";

interface SubCategoryManagerProps {
  tripId: string;
  onBack: () => void;
}

export const SubCategoryManager = ({ tripId, onBack }: SubCategoryManagerProps) => {
  const { trips, subCategories, addSubCategory, updateSubCategory, deleteSubCategory } = useAppStore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", parentId: "" });

  const trip = trips.find((t) => t.id === tripId);
  const tripSubCategories = subCategories.filter((s) => s.tripId === tripId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast({ title: "Error", description: "Category name is required", variant: "destructive" });
      return;
    }

    if (editingId) {
      updateSubCategory(editingId, formData);
      toast({ title: "Success", description: "Category updated successfully" });
    } else {
      addSubCategory({ ...formData, tripId, parentId: formData.parentId || undefined });
      toast({ title: "Success", description: "Category created successfully" });
    }

    setIsOpen(false);
    setEditingId(null);
    setFormData({ name: "", parentId: "" });
  };

  const handleEdit = (id: string) => {
    const cat = subCategories.find((c) => c.id === id);
    if (cat) {
      setFormData({ name: cat.name, parentId: cat.parentId || "" });
      setEditingId(id);
      setIsOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure? This will delete all nested categories.")) {
      deleteSubCategory(id);
      toast({ title: "Success", description: "Category deleted successfully" });
    }
  };

  const getNestedCategories = (parentId?: string) => {
    return tripSubCategories.filter((c) => c.parentId === parentId);
  };

  const renderCategories = (parentId?: string, level = 0) => {
    const categories = getNestedCategories(parentId);
    
    return categories.map((cat) => (
      <div key={cat.id} style={{ marginLeft: `${level * 24}px` }}>
        <Card className="mb-2 hover:shadow-md transition-shadow group">
          <CardHeader className="py-3">
            <CardTitle className="text-lg flex items-center justify-between">
              {cat.name}
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button size="icon" variant="ghost" onClick={() => handleEdit(cat.id)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(cat.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
        </Card>
        {renderCategories(cat.id, level + 1)}
      </div>
    ));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Sub-Categories: {trip?.name}</h1>
          <p className="text-muted-foreground">Manage nested categories for this trip</p>
        </div>
        <Button onClick={() => { setIsOpen(true); setEditingId(null); setFormData({ name: "", parentId: "" }); }}>
          <Plus className="mr-2 h-4 w-4" /> Add Category
        </Button>
      </div>

      <div className="space-y-2">
        {renderCategories()}
      </div>

      {tripSubCategories.length === 0 && (
        <Card className="text-center p-12">
          <p className="text-muted-foreground mb-4">No categories created yet</p>
          <Button onClick={() => setIsOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Create First Category
          </Button>
        </Card>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Category" : "Create New Category"}</DialogTitle>
            <DialogDescription>Add category details</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Category Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Inner City"
                />
              </div>
              <div>
                <Label htmlFor="parent">Parent Category (optional)</Label>
                <select
                  id="parent"
                  className="w-full p-2 border rounded-md"
                  value={formData.parentId}
                  onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                >
                  <option value="">None (Top Level)</option>
                  {tripSubCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
