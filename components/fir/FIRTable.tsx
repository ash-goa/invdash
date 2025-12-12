'use client';

import { useState, useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { firAPI } from '@/services/api';

interface FIR {
  _id: string;
  firNumber: string;
  sections: Array<{ act: string; section: string; offenseSummary: string }>;
  policeStation: string;
  filingDate: string;
  seriousnessDays: 60 | 90;
  disposalStatus: 'Registered' | 'Chargesheeted' | 'Finalized';
  disposalDate?: string;
  disposalDueDate?: string;
  daysRemaining?: number;
  ioName: string;
  ioMobile: string;
  socVisit?: 'Visited' | 'Not Visited';
  fslVisit?: 'Yes' | 'No' | 'Not Required';
  esakshayIdCreated?: { status: 'Yes' | 'NO'; date?: string | Date };
  esakshayLinked?: 'Yes' | 'No';
  accusedArrested?: { status: 'Yes' | 'After Investigation' | 'Not Required'; date?: string | Date };
  crpiCollected?: 'Yes' | 'No';
  nafisCollected?: 'Yes' | 'No';
  disposal?: { status: 'Yes' | 'No'; date?: string | Date; disposalStatus?: 'Registered' | 'Chargesheeted' | 'Finalized' };
}

interface FIRTableProps {
  firs: FIR[];
  onRefresh: () => void;
}

export default function FIRTable({ firs, onRefresh }: FIRTableProps) {
  const [updating, setUpdating] = useState<string | null>(null);
  const [localFirs, setLocalFirs] = useState<FIR[]>(firs);

  // Update local state when firs prop changes
  useEffect(() => {
    setLocalFirs(firs);
  }, [firs]);

  const updateField = async (id: string, field: string, value: any) => {
    const fir = localFirs.find(f => {
      // Handle both string and ObjectId formats
      const firId = typeof f._id === 'string' ? f._id : (f._id as any)?.toString?.() || String(f._id);
      return firId === id;
    });
    if (!fir) return;

    // Check if value actually changed
    const currentValue = (fir as any)[field];
    if (JSON.stringify(currentValue) === JSON.stringify(value)) {
      return; // No change, skip update
    }

    try {
      // Ensure ID is a string
      const firId = typeof fir._id === 'string' ? fir._id : (fir._id as any)?.toString?.() || String(fir._id);
      setUpdating(firId);

      // Optimistically update local state
      setLocalFirs(prev => prev.map(f => {
        const fId = typeof f._id === 'string' ? f._id : (f._id as any)?.toString?.() || String(f._id);
        return fId === firId ? { ...f, [field]: value } : f;
      }));

      const response = await firAPI.updateFIR(firId, { [field]: value });

      if (!response.success) {
        // Revert on error
        setLocalFirs(firs);
        alert(response.message || 'Failed to update FIR');
        onRefresh(); // Refresh to get correct data
      } else {
        // Refresh to get updated data from server
        onRefresh();
      }
    } catch (error: any) {
      console.error('Error updating FIR:', error);
      // Revert on error
      setLocalFirs(firs);
      alert(error.message || 'Failed to update FIR');
      onRefresh(); // Refresh to get correct data
    } finally {
      setUpdating(null);
    }
  };


  const formatDate = (date?: string) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-GB');
  };

  return (
    <div className="w-full overflow-x-auto">
      <table className="min-w-[2400px] w-full text-sm border-collapse">
        <thead>
          <tr className="bg-muted/50 border-b">
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">FIR Number</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">Sections</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">Police Station</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">Date of Registration</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">IO Name</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">IO Mobile</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">Time Limit</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">SOC Visit</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">FSL Visit</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">ESakshay ID</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">ESakshay Linked</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">Accused Arrested</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">CRPI</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">NAFIS</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">Disposal</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">Disposal Status</th>
            <th className="px-3 py-2 text-left font-medium text-muted-foreground">Days Remaining</th>
          </tr>
        </thead>
        <tbody>
          {localFirs.map((fir) => {
            // Ensure ID is always a string
            const firId = typeof fir._id === 'string' ? fir._id : String(fir._id);
            return (
              <tr key={firId} className="border-b hover:bg-muted/30">
                {/* FIR Number */}
                <td className="px-3 py-2 font-medium">{fir.firNumber}</td>

                {/* Sections */}
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {fir.sections?.map((s, i) => (
                      <span key={i} className="text-xs bg-accent px-1.5 py-0.5 rounded">
                        {s.act} {s.section} ({s.offenseSummary})
                      </span>
                    ))}
                  </div>
                </td>

                {/* Police Station */}
                <td className="px-3 py-2">{fir.policeStation}</td>

                {/* Date of Registration */}
                <td className="px-3 py-2">{formatDate(fir.filingDate)}</td>

                {/* IO Name */}
                <td className="px-3 py-2">
                  <Input
                    value={fir.ioName}
                    onChange={(e) => {
                      setLocalFirs(prev => prev.map(f =>
                        f._id === fir._id ? { ...f, ioName: e.target.value } : f
                      ));
                    }}
                    onBlur={(e) => updateField(firId, 'ioName', e.target.value)}
                    className="h-8 w-32 text-sm"
                    disabled={updating === firId}
                  />
                </td>

                {/* IO Mobile */}
                <td className="px-3 py-2">
                  <Input
                    value={fir.ioMobile}
                    onChange={(e) => {
                      setLocalFirs(prev => prev.map(f =>
                        f._id === fir._id ? { ...f, ioMobile: e.target.value } : f
                      ));
                    }}
                    onBlur={(e) => updateField(firId, 'ioMobile', e.target.value)}
                    className="h-8 w-28 text-sm"
                    maxLength={10}
                    disabled={updating === firId}
                  />
                </td>

                {/* Time Limit */}
                <td className="px-3 py-2">
                  <Select
                    value={fir.seriousnessDays.toString()}
                    onValueChange={(v) => {
                      const newValue = parseInt(v) as 60 | 90;
                      setLocalFirs(prev => prev.map(f =>
                        f._id === fir._id ? { ...f, seriousnessDays: newValue } : f
                      ));
                      updateField(firId, 'seriousnessDays', newValue);
                    }}
                    disabled={updating === firId}
                  >
                    <SelectTrigger className="h-8 w-20 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="60">60</SelectItem>
                      <SelectItem value="90">90</SelectItem>
                    </SelectContent>
                  </Select>
                </td>

                {/* SOC Visit */}
                <td className="px-3 py-2">
                  <Select
                    value={fir.socVisit || 'Not Visited'}
                    onValueChange={(v) => {
                      setLocalFirs(prev => prev.map(f =>
                        f._id === fir._id ? { ...f, socVisit: v as 'Visited' | 'Not Visited' } : f
                      ));
                      updateField(firId, 'socVisit', v);
                    }}
                    disabled={updating === firId}
                  >
                    <SelectTrigger className="h-8 w-28 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Visited">Visited</SelectItem>
                      <SelectItem value="Not Visited">Not Visited</SelectItem>
                    </SelectContent>
                  </Select>
                </td>

                {/* FSL Visit */}
                <td className="px-3 py-2">
                  <Select
                    value={fir.fslVisit || 'Not Required'}
                    onValueChange={(v) => {
                      setLocalFirs(prev => prev.map(f =>
                        f._id === fir._id ? { ...f, fslVisit: v as 'Yes' | 'No' | 'Not Required' } : f
                      ));
                      updateField(firId, 'fslVisit', v);
                    }}
                    disabled={updating === firId}
                  >
                    <SelectTrigger className="h-8 w-32 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                      <SelectItem value="Not Required">Not Required</SelectItem>
                    </SelectContent>
                  </Select>
                </td>

                {/* ESakshay ID Created */}
                <td className="px-3 py-2">
                  <div className="flex flex-col gap-1">
                    <Select
                      value={fir.esakshayIdCreated?.status || 'NO'}
                      onValueChange={(v) => {
                        const newValue = { status: v as 'Yes' | 'NO', date: v === 'Yes' ? (fir.esakshayIdCreated?.date || '') : undefined };
                        setLocalFirs(prev => prev.map(f =>
                          f._id === fir._id ? { ...f, esakshayIdCreated: newValue } : f
                        ));
                        updateField(firId, 'esakshayIdCreated', newValue);
                      }}
                      disabled={updating === firId}
                    >
                      <SelectTrigger className="h-8 w-20 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="NO">NO</SelectItem>
                      </SelectContent>
                    </Select>
                    {fir.esakshayIdCreated?.status === 'Yes' && (
                      <Input
                        type="date"
                        value={fir.esakshayIdCreated?.date ? (typeof fir.esakshayIdCreated.date === 'string' ? fir.esakshayIdCreated.date.split('T')[0] : new Date(fir.esakshayIdCreated.date).toISOString().split('T')[0]) : ''}
                        onChange={(e) => {
                          const newValue = { status: 'Yes' as const, date: e.target.value };
                          setLocalFirs(prev => prev.map(f =>
                            f._id === fir._id ? { ...f, esakshayIdCreated: newValue } : f
                          ));
                          updateField(firId, 'esakshayIdCreated', newValue);
                        }}
                        className="h-7 w-full text-xs"
                        disabled={updating === firId}
                      />
                    )}
                  </div>
                </td>

                {/* ESakshay Linked */}
                <td className="px-3 py-2">
                  <Select
                    value={fir.esakshayLinked || 'No'}
                    onValueChange={(v) => {
                      setLocalFirs(prev => prev.map(f =>
                        f._id === fir._id ? { ...f, esakshayLinked: v as 'Yes' | 'No' } : f
                      ));
                      updateField(firId, 'esakshayLinked', v);
                    }}
                    disabled={updating === firId}
                  >
                    <SelectTrigger className="h-8 w-20 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                </td>

                {/* Accused Arrested */}
                <td className="px-3 py-2">
                  <div className="flex flex-col gap-1">
                    <Select
                      value={fir.accusedArrested?.status || 'Not Required'}
                      onValueChange={(v) => {
                        const newValue = { status: v as 'Yes' | 'After Investigation' | 'Not Required', date: v === 'Yes' ? (fir.accusedArrested?.date || '') : undefined };
                        setLocalFirs(prev => prev.map(f =>
                          f._id === fir._id ? { ...f, accusedArrested: newValue } : f
                        ));
                        updateField(firId, 'accusedArrested', newValue);
                      }}
                      disabled={updating === firId}
                    >
                      <SelectTrigger className="h-8 w-36 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="After Investigation">After Investigation</SelectItem>
                        <SelectItem value="Not Required">Not Required</SelectItem>
                      </SelectContent>
                    </Select>
                    {fir.accusedArrested?.status === 'Yes' && (
                      <Input
                        type="date"
                        value={fir.accusedArrested?.date ? (typeof fir.accusedArrested.date === 'string' ? fir.accusedArrested.date.split('T')[0] : new Date(fir.accusedArrested.date).toISOString().split('T')[0]) : ''}
                        onChange={(e) => {
                          const newValue = { status: 'Yes' as const, date: e.target.value };
                          setLocalFirs(prev => prev.map(f =>
                            f._id === fir._id ? { ...f, accusedArrested: newValue } : f
                          ));
                          updateField(firId, 'accusedArrested', newValue);
                        }}
                        className="h-7 w-full text-xs"
                        disabled={updating === firId}
                      />
                    )}
                  </div>
                </td>

                {/* CRPI Collected */}
                <td className="px-3 py-2">
                  <Select
                    value={fir.crpiCollected || 'No'}
                    onValueChange={(v) => {
                      setLocalFirs(prev => prev.map(f =>
                        f._id === fir._id ? { ...f, crpiCollected: v as 'Yes' | 'No' } : f
                      ));
                      updateField(firId, 'crpiCollected', v);
                    }}
                    disabled={updating === firId}
                  >
                    <SelectTrigger className="h-8 w-20 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                </td>

                {/* NAFIS Collected */}
                <td className="px-3 py-2">
                  <Select
                    value={fir.nafisCollected || 'No'}
                    onValueChange={(v) => {
                      setLocalFirs(prev => prev.map(f =>
                        f._id === fir._id ? { ...f, nafisCollected: v as 'Yes' | 'No' } : f
                      ));
                      updateField(firId, 'nafisCollected', v);
                    }}
                    disabled={updating === firId}
                  >
                    <SelectTrigger className="h-8 w-20 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                </td>

                {/* Disposal */}
                <td className="px-3 py-2">
                  <div className="flex flex-col gap-1">
                    <Select
                      value={fir.disposal?.status || 'No'}
                      onValueChange={(v) => {
                        const newValue = {
                          status: v as 'Yes' | 'No',
                          date: v === 'Yes' ? (fir.disposal?.date || '') : undefined,
                          disposalStatus: v === 'Yes' ? (fir.disposal?.disposalStatus || 'Registered') : undefined
                        };
                        setLocalFirs(prev => prev.map(f =>
                          f._id === fir._id ? { ...f, disposal: newValue } : f
                        ));
                        updateField(firId, 'disposal', newValue);
                      }}
                      disabled={updating === firId}
                    >
                      <SelectTrigger className="h-8 w-20 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                    {fir.disposal?.status === 'Yes' && (
                      <>
                        <Input
                          type="date"
                          value={fir.disposal?.date ? (typeof fir.disposal.date === 'string' ? fir.disposal.date.split('T')[0] : new Date(fir.disposal.date).toISOString().split('T')[0]) : ''}
                          onChange={(e) => {
                            const newValue = { ...fir.disposal!, date: e.target.value };
                            setLocalFirs(prev => prev.map(f =>
                              f._id === fir._id ? { ...f, disposal: newValue } : f
                            ));
                            updateField(firId, 'disposal', newValue);
                          }}
                          className="h-7 w-full text-xs"
                          disabled={updating === firId}
                        />
                        <Select
                          value={fir.disposal?.disposalStatus || fir.disposalStatus || 'Registered'}
                          onValueChange={(v) => {
                            const newValue = { ...fir.disposal!, disposalStatus: v as 'Registered' | 'Chargesheeted' | 'Finalized' };
                            setLocalFirs(prev => prev.map(f =>
                              f._id === fir._id ? { ...f, disposal: newValue } : f
                            ));
                            updateField(firId, 'disposal', newValue);
                          }}
                          disabled={updating === firId}
                        >
                          <SelectTrigger className="h-7 w-full text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Registered">Registered</SelectItem>
                            <SelectItem value="Chargesheeted">Chargesheeted</SelectItem>
                            <SelectItem value="Finalized">Finalized</SelectItem>
                          </SelectContent>
                        </Select>
                      </>
                    )}
                  </div>
                </td>

                {/* Disposal Status */}
                <td className="px-3 py-2">
                  <span className={cn(
                    'inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold',
                    fir.disposalStatus === 'Registered' && 'bg-amber-100 text-amber-800',
                    fir.disposalStatus === 'Chargesheeted' && 'bg-blue-100 text-blue-800',
                    fir.disposalStatus === 'Finalized' && 'bg-emerald-100 text-emerald-800'
                  )}>
                    {fir.disposalStatus}
                  </span>
                </td>

                {/* Days Remaining */}
                <td className={cn('px-3 py-2 font-semibold', (fir.daysRemaining ?? 0) < 0 && 'text-destructive')}>
                  {fir.daysRemaining !== null && fir.daysRemaining !== undefined ? fir.daysRemaining : '-'}
                </td>
              </tr>
            );
          })}
          {localFirs.length === 0 && (
            <tr>
              <td colSpan={17} className="px-4 py-6 text-center text-muted-foreground">
                No FIRs found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

