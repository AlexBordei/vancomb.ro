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
import { differenceInDays } from 'date-fns';

interface Driver {
  id: string;
  name: string;
}

interface LeaveFormProps {
  drivers: Driver[];
  onSubmit: () => void;
}

export default function LeaveForm({ drivers, onSubmit }: LeaveFormProps) {
  const [formData, setFormData] = useState({
    driverId: '',
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const calculateDays = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const days = differenceInDays(end, start) + 1;
      return days > 0 ? days : 0;
    }
    return 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.driverId || !formData.leaveType || !formData.startDate || !formData.endDate) {
      setError('Toate câmpurile obligatorii trebuie completate');
      return;
    }

    const days = calculateDays();
    if (days <= 0) {
      setError('Data de sfârșit trebuie să fie după data de început');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          days,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Eroare la salvarea concediului');
      }

      onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Eroare la salvarea concediului');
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
          Șofer <span className="text-destructive">*</span>
        </label>
        <Select value={formData.driverId} onValueChange={(value) => setFormData({ ...formData, driverId: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Selectează șoferul" />
          </SelectTrigger>
          <SelectContent>
            {drivers.map((driver) => (
              <SelectItem key={driver.id} value={driver.id}>
                {driver.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">
          Tip Concediu <span className="text-destructive">*</span>
        </label>
        <Select value={formData.leaveType} onValueChange={(value) => setFormData({ ...formData, leaveType: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Selectează tipul de concediu" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="VACATION">Concediu de odihnă</SelectItem>
            <SelectItem value="SICK_LEAVE">Concediu medical</SelectItem>
            <SelectItem value="PERSONAL">Concediu personal</SelectItem>
            <SelectItem value="UNPAID">Concediu fără plată</SelectItem>
            <SelectItem value="OTHER">Altele</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">
            Data început <span className="text-destructive">*</span>
          </label>
          <Input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">
            Data sfârșit <span className="text-destructive">*</span>
          </label>
          <Input
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            required
          />
        </div>
      </div>

      {formData.startDate && formData.endDate && (
        <div className="bg-muted p-3 rounded-md">
          <p className="text-sm">
            <span className="font-medium">Număr zile:</span> {calculateDays()} zile
          </p>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium">Motiv</label>
        <textarea
          className="w-full min-h-[100px] px-3 py-2 text-sm border rounded-md"
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          placeholder="Introduceți motivul concediului (opțional)"
        />
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? 'Se salvează...' : 'Salvează Concediu'}
        </Button>
      </div>
    </form>
  );
}
