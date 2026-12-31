import { useState, useRef } from 'react';
import { Upload, Car, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useVehicleStore } from '@/stores/vehicleStore';
import { useToast } from '@/hooks/use-toast';

export const RegisterVehicleDialog = () => {
  const [open, setOpen] = useState(false);
  const [plateImage, setPlateImage] = useState<string>('');
  const [formData, setFormData] = useState({
    numberPlate: '',
    ownerName: '',
    ownerContact: '',
    vehicleType: 'car' as 'car' | 'motorcycle' | 'truck' | 'other',
    color: '',
    model: '',
    notes: '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addVehicle } = useVehicleStore();
  const { toast } = useToast();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPlateImage(reader.result as string);
        const mockPlate = 'ABC-' + Math.floor(Math.random() * 9000 + 1000);
        setFormData((prev) => ({ ...prev, numberPlate: mockPlate }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!plateImage || !formData.numberPlate || !formData.ownerName) {
      toast({
        title: 'Missing Information',
        description: 'Please upload plate image and fill required fields.',
        variant: 'destructive',
      });
      return;
    }

    addVehicle({
      ...formData,
      plateImageUrl: plateImage,
    });

    toast({
      title: 'Vehicle Registered',
      description: `${formData.numberPlate} has been added to the database.`,
    });

    setPlateImage('');
    setFormData({
      numberPlate: '',
      ownerName: '',
      ownerContact: '',
      vehicleType: 'car',
      color: '',
      model: '',
      notes: '',
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 shrink-0 gap-2 whitespace-nowrap border-white/10 bg-white/[0.04] px-3.5 text-zinc-200 hover:border-emerald-500/40 hover:bg-white/[0.07] hover:text-white"
        >
          <Car className="h-3.5 w-3.5 text-emerald-400" />
          <span>Register Vehicle</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
              <Car className="h-4 w-4 text-emerald-400" />
            </span>
            Register Vehicle
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Upload a number plate photo to link a vehicle profile for acoustic alert matching.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-300">Number Plate Image *</Label>
            <div className="rounded-2xl border border-dashed border-white/15 bg-black/35 p-5 text-center transition-colors hover:border-emerald-500/40">
              {plateImage ? (
                <div className="relative">
                  <img
                    src={plateImage}
                    alt="Number plate"
                    className="mx-auto max-h-40 rounded-xl border border-white/10"
                  />
                  <Button
                    size="icon"
                    variant="destructive"
                    className="absolute right-2 top-2 h-7 w-7 rounded-full"
                    onClick={() => setPlateImage('')}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <div>
                  <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                    <Upload className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="mb-3 text-xs text-zinc-400">
                    Upload or take a photo of the number plate
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-2 border-white/10 bg-white/[0.04] text-zinc-200 hover:border-emerald-500/40"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Browse File
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="numberPlate" className="text-xs font-medium text-zinc-300">
              Number Plate *
            </Label>
            <Input
              id="numberPlate"
              value={formData.numberPlate}
              onChange={(e) =>
                setFormData({ ...formData, numberPlate: e.target.value.toUpperCase() })
              }
              placeholder="ABC-1234"
              className="font-mono uppercase"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ownerName" className="text-xs font-medium text-zinc-300">
              Owner Name *
            </Label>
            <Input
              id="ownerName"
              value={formData.ownerName}
              onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
              placeholder="John Doe"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ownerContact" className="text-xs font-medium text-zinc-300">
              Contact Number
            </Label>
            <Input
              id="ownerContact"
              value={formData.ownerContact}
              onChange={(e) => setFormData({ ...formData, ownerContact: e.target.value })}
              placeholder="+1 234 567 8900"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="vehicleType" className="text-xs font-medium text-zinc-300">
              Vehicle Type
            </Label>
            <Select
              value={formData.vehicleType}
              onValueChange={(value: 'car' | 'motorcycle' | 'truck' | 'other') =>
                setFormData({ ...formData, vehicleType: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="car">Car</SelectItem>
                <SelectItem value="motorcycle">Motorcycle</SelectItem>
                <SelectItem value="truck">Truck</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="color" className="text-xs font-medium text-zinc-300">
                Color
              </Label>
              <Input
                id="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                placeholder="Black"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="model" className="text-xs font-medium text-zinc-300">
                Model
              </Label>
              <Input
                id="model"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                placeholder="Tesla Model 3"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-xs font-medium text-zinc-300">
              Notes
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional information..."
              rows={3}
            />
          </div>

          <Button
            onClick={handleSubmit}
            className="h-11 w-full bg-white text-black hover:bg-zinc-200"
          >
            Register Vehicle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
