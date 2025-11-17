'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Vehicle {
  id: string;
  plateNumber: string;
  model: string;
}

interface MaintenanceFormProps {
  vehicles: Vehicle[];
  onSubmit: () => void;
}

export default function MaintenanceForm({ vehicles, onSubmit }: MaintenanceFormProps) {
  const [formData, setFormData] = useState({
    vehicleId: '',
    maintenanceType: '',
    scheduledDate: '',
    scheduledEndDate: '',
    serviceProvider: '',
    description: '',
    estimatedCost: '',
    odometer: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.vehicleId || !formData.maintenanceType || !formData.scheduledDate) {
      setError('Vehiculul, tipul de mentenanță și data programată sunt obligatorii');
      return;
    }

    if (formData.scheduledEndDate && formData.scheduledDate > formData.scheduledEndDate) {
      setError('Data de sfârșit trebuie să fie după data de început');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/maintenance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          estimatedCost: formData.estimatedCost ? parseFloat(formData.estimatedCost) : null,
          odometer: formData.odometer ? parseFloat(formData.odometer) : null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Eroare la salvarea mentenanței');
      }

      onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Eroare la salvarea mentenanței');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-destructive/15 text-destructive px-4 py-2 rounded-md text-sm">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium">
          Vehicul <span className="text-destructive">*</span>
        </label>
        <Select
          value={formData.vehicleId}
          onValueChange={(value) => setFormData({ ...formData, vehicleId: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selectează vehiculul" />
          </SelectTrigger>
          <SelectContent>
            {vehicles.map((vehicle) => (
              <SelectItem key={vehicle.id} value={vehicle.id}>
                {vehicle.plateNumber} - {vehicle.model}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">
          Tip Mentenanță <span className="text-destructive">*</span>
        </label>
        <Select
          value={formData.maintenanceType}
          onValueChange={(value) => setFormData({ ...formData, maintenanceType: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selectează tipul de mentenanță" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ROUTINE_SERVICE">Service periodic</SelectItem>
            <SelectItem value="TIRE_CHANGE">Schimb anvelope</SelectItem>
            <SelectItem value="BRAKE_SERVICE">Service frâne</SelectItem>
            <SelectItem value="OIL_CHANGE">Schimb ulei</SelectItem>
            <SelectItem value="INSPECTION">Inspecție tehnică (ITP)</SelectItem>
            <SelectItem value="REPAIR">Reparație</SelectItem>
            <SelectItem value="CLEANING">Curățenie</SelectItem>
            <SelectItem value="OTHER">Altele</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">
            Data programată <span className="text-destructive">*</span>
          </label>
          <Input
            type="date"
            value={formData.scheduledDate}
            onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Data finalizare estimată</label>
          <Input
            type="date"
            value={formData.scheduledEndDate}
            onChange={(e) => setFormData({ ...formData, scheduledEndDate: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Furnizor Service</label>
        <Input
          type="text"
          value={formData.serviceProvider}
          onChange={(e) => setFormData({ ...formData, serviceProvider: e.target.value })}
          placeholder="Nume service/garaj"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Cost estimat (RON)</label>
          <Input
            type="number"
            step="0.01"
            value={formData.estimatedCost}
            onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
            placeholder="0.00"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Kilometraj (km)</label>
          <Input
            type="number"
            value={formData.odometer}
            onChange={(e) => setFormData({ ...formData, odometer: e.target.value })}
            placeholder="0"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Descriere</label>
        <textarea
          className="w-full min-h-[100px] px-3 py-2 text-sm border rounded-md"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Detalii despre mentenanță (opțional)"
        />
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? 'Se salvează...' : 'Salvează Mentenanță'}
        </Button>
      </div>
    </form>
  );
}
