import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, GripVertical, Pencil, Trash2 } from "lucide-react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import * as LucideIcons from "lucide-react";

const iconOptions = [
  "Home", "Plane", "MapPin", "Users", "UserCheck", "Settings", "Bell", 
  "FileText", "BookOpen", "Calendar", "Map", "Globe", "Star", "Heart",
  "Settings2", "Layout", "Database"
];

interface SortablePageItemProps {
  page: any;
  onToggle: (id: string, enabled: boolean) => void;
  onRename: (page: any) => void;
  onDelete: (id: string) => void;
}

function SortablePageItem({ page, onToggle, onRename, onDelete }: SortablePageItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const Icon = (LucideIcons as any)[page.icon] || LucideIcons.Circle;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-4 p-4 bg-card/60 backdrop-blur-md rounded-lg border border-border/50 hover:border-primary/50 transition-all"
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </div>

      <div className="flex items-center gap-3 flex-1">
        <Icon className="h-5 w-5 text-primary" />
        <div className="flex-1">
          <p className="font-medium text-foreground">{page.name}</p>
          {page.description && (
            <p className="text-sm text-muted-foreground">{page.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Label htmlFor={`toggle-${page.id}`} className="text-sm text-muted-foreground">
            {page.enabled ? "On" : "Off"}
          </Label>
          <Switch
            id={`toggle-${page.id}`}
            checked={page.enabled}
            onCheckedChange={(checked) => onToggle(page.id, checked)}
          />
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => onRename(page)}
        >
          <Pencil className="h-4 w-4" />
        </Button>

        {page.type === "custom" && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(page.id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        )}
      </div>
    </div>
  );
}

export default function PageManager() {
  const pages = useAppStore((state) => state.pages);
  const updatePage = useAppStore((state) => state.updatePage);
  const reorderPages = useAppStore((state) => state.reorderPages);
  const addPage = useAppStore((state) => state.addPage);
  const deletePage = useAppStore((state) => state.deletePage);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false);
  const [selectedPage, setSelectedPage] = useState<any>(null);

  const [newPageName, setNewPageName] = useState("");
  const [newPageIcon, setNewPageIcon] = useState("BookOpen");
  const [newPageDescription, setNewPageDescription] = useState("");
  const [newPagePath, setNewPagePath] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortedPages = [...pages].sort((a, b) => a.order - b.order);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sortedPages.findIndex((p) => p.id === active.id);
      const newIndex = sortedPages.findIndex((p) => p.id === over.id);

      const newPages = arrayMove(sortedPages, oldIndex, newIndex).map((p, index) => ({
        ...p,
        order: index,
      }));

      reorderPages(newPages);
      toast.success("Pages reordered successfully");
    }
  };

  const handleToggle = (id: string, enabled: boolean) => {
    updatePage(id, { enabled });
    toast.success(enabled ? "Page enabled" : "Page disabled");
  };

  const handleRename = (page: any) => {
    setSelectedPage(page);
    setNewPageName(page.name);
    setNewPageIcon(page.icon);
    setNewPageDescription(page.description || "");
    setIsRenameDialogOpen(true);
  };

  const handleSaveRename = () => {
    if (!newPageName.trim()) {
      toast.error("Page name is required");
      return;
    }

    updatePage(selectedPage.id, {
      name: newPageName,
      icon: newPageIcon,
      description: newPageDescription,
    });

    toast.success("Page updated successfully");
    setIsRenameDialogOpen(false);
    setSelectedPage(null);
  };

  const handleAddPage = () => {
    if (!newPageName.trim() || !newPagePath.trim()) {
      toast.error("Page name and path are required");
      return;
    }

    addPage({
      name: newPageName,
      path: newPagePath.startsWith("/") ? newPagePath : `/${newPagePath}`,
      icon: newPageIcon,
      enabled: true,
      type: "custom",
      description: newPageDescription,
    });

    toast.success("Custom page added successfully");
    setIsAddDialogOpen(false);
    setNewPageName("");
    setNewPagePath("");
    setNewPageIcon("BookOpen");
    setNewPageDescription("");
  };

  const handleDelete = (id: string) => {
    deletePage(id);
    toast.success("Page deleted successfully");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="bg-card/60 backdrop-blur-md border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Page Manager</CardTitle>
              <CardDescription>
                Manage app pages, reorder them, and control their visibility
              </CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Custom Page
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card/95 backdrop-blur-md">
                <DialogHeader>
                  <DialogTitle>Add Custom Page</DialogTitle>
                  <DialogDescription>
                    Create a new custom page for your app
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="page-name">Page Name</Label>
                    <Input
                      id="page-name"
                      value={newPageName}
                      onChange={(e) => setNewPageName(e.target.value)}
                      placeholder="My Custom Page"
                    />
                  </div>
                  <div>
                    <Label htmlFor="page-path">Page Path</Label>
                    <Input
                      id="page-path"
                      value={newPagePath}
                      onChange={(e) => setNewPagePath(e.target.value)}
                      placeholder="/my-custom-page"
                    />
                  </div>
                  <div>
                    <Label htmlFor="page-icon">Icon</Label>
                    <Select value={newPageIcon} onValueChange={setNewPageIcon}>
                      <SelectTrigger id="page-icon">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {iconOptions.map((icon) => {
                          const Icon = (LucideIcons as any)[icon];
                          return (
                            <SelectItem key={icon} value={icon}>
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                {icon}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="page-description">Description (Optional)</Label>
                    <Textarea
                      id="page-description"
                      value={newPageDescription}
                      onChange={(e) => setNewPageDescription(e.target.value)}
                      placeholder="Brief description of the page"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddPage}>Add Page</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sortedPages.map((p) => p.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {sortedPages.map((page) => (
                  <SortablePageItem
                    key={page.id}
                    page={page}
                    onToggle={handleToggle}
                    onRename={handleRename}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </CardContent>
      </Card>

      {/* Rename Dialog */}
      <Dialog open={isRenameDialogOpen} onOpenChange={setIsRenameDialogOpen}>
        <DialogContent className="bg-card/95 backdrop-blur-md">
          <DialogHeader>
            <DialogTitle>Edit Page</DialogTitle>
            <DialogDescription>Update the page details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rename-page-name">Page Name</Label>
              <Input
                id="rename-page-name"
                value={newPageName}
                onChange={(e) => setNewPageName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="rename-page-icon">Icon</Label>
              <Select value={newPageIcon} onValueChange={setNewPageIcon}>
                <SelectTrigger id="rename-page-icon">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {iconOptions.map((icon) => {
                    const Icon = (LucideIcons as any)[icon];
                    return (
                      <SelectItem key={icon} value={icon}>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          {icon}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="rename-page-description">Description (Optional)</Label>
              <Textarea
                id="rename-page-description"
                value={newPageDescription}
                onChange={(e) => setNewPageDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRenameDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveRename}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
