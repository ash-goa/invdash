'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trash2, Plus, Clock } from 'lucide-react';
import { POLICE_STATION_HIERARCHY } from '@/constants/policeStations';
import type { FIRFormData, Section } from '@/types/fir';

interface FIRModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: FIRFormData) => void;
  initialData?: FIRFormData;
  existingNumbers: string[];
  excludeNumberOnEdit?: string;
}

export default function FIRModal({
  open,
  onClose,
  onSave,
  initialData,
  existingNumbers,
  excludeNumberOnEdit,
}: FIRModalProps) {
  // State management for Police Station of Registration
  const [selectedMainDivRegistration, setSelectedMainDivRegistration] = useState<string>('');
  const [selectedSubdivisionRegistration, setSelectedSubdivisionRegistration] = useState<string>('');
  const [selectedStationRegistration, setSelectedStationRegistration] = useState<string>('');

  const [data, setData] = useState<FIRFormData>(() => ({
    firNumber: '',
    sections: [{ act: 'BNSS', section: '', offenseSummary: '' }],
    policeStationOfRegistration: {
      mainDivision: '',
      subdivision: '',
      station: '',
    },
    filingDate: '',
    seriousnessDays: 90,
    ioName: '',
    ioMobile: '',
    socVisit: 'Not Visited',
    fslVisit: 'Not Required',
    esakshayIdCreated: { status: 'NO' },
    esakshayLinked: 'No',
    accusedArrested: { status: 'Not Required' },
    crpiCollected: 'No',
    nafisCollected: 'No',
    disposal: { status: 'No' },
  }));

  // Helper functions for police station hierarchy
  const getMainDivisionsForRegistration = () => {
    return POLICE_STATION_HIERARCHY.filter(
      (district: any) => !district.isAssignedOnly
    ).map((district) => district.label);
  };

  const getSubdivisions = (mainDivision: string) => {
    const district = POLICE_STATION_HIERARCHY.find((d) => d.label === mainDivision);
    if (district?.subdivisions) {
      return district.subdivisions.map((sub) => sub.label);
    }
    return [];
  };

  const getStations = (mainDivision: string, subdivision: string) => {
    const district = POLICE_STATION_HIERARCHY.find((d) => d.label === mainDivision);
    if (district?.subdivisions) {
      const sub = district.subdivisions.find((s) => s.label === subdivision);
      return sub?.stations || [];
    } else {
      return (district as any)?.stations || [];
    }
  };

  const hasSubdivisions = (mainDivision: string) => {
    const district = POLICE_STATION_HIERARCHY.find((d) => d.label === mainDivision);
    return district?.subdivisions && district.subdivisions.length > 0;
  };

  const getDirectStations = (mainDivision: string) => {
    const district = POLICE_STATION_HIERARCHY.find((d) => d.label === mainDivision);
    return (district as any)?.stations || [];
  };

  const hasSingleStation = (mainDivision: string) => {
    const stations = getDirectStations(mainDivision);
    return stations.length === 1;
  };

  // Initialize form data
  useEffect(() => {
    if (open) {
      if (initialData) {
        setData(initialData);
        setSelectedMainDivRegistration(initialData.policeStationOfRegistration.mainDivision);
        setSelectedSubdivisionRegistration(initialData.policeStationOfRegistration.subdivision);
        setSelectedStationRegistration(initialData.policeStationOfRegistration.station);
      } else {
        const defaultMainDiv = getMainDivisionsForRegistration()[0] || '';
        setData({
          firNumber: '',
          sections: [{ act: 'BNSS', section: '', offenseSummary: '' }],
          policeStationOfRegistration: {
            mainDivision: defaultMainDiv,
            subdivision: '',
            station: '',
          },
          filingDate: '',
          seriousnessDays: 90,
          ioName: '',
          ioMobile: '',
          socVisit: 'Not Visited',
          fslVisit: 'Not Required',
          esakshayIdCreated: { status: 'NO' },
          esakshayLinked: 'No',
          accusedArrested: { status: 'Not Required' },
          crpiCollected: 'No',
          nafisCollected: 'No',
          disposal: { status: 'No' },
        });
        setSelectedMainDivRegistration(defaultMainDiv);
        setSelectedSubdivisionRegistration('');
        setSelectedStationRegistration('');
      }
    }
  }, [open, initialData]);

  // Handle police station selection
  const handleMainDivRegistrationChange = (value: string) => {
    setSelectedMainDivRegistration(value);
    setSelectedSubdivisionRegistration('');
    setSelectedStationRegistration('');

    if (value && !hasSubdivisions(value)) {
      if (hasSingleStation(value)) {
        const stationName = getDirectStations(value)[0];
        setSelectedStationRegistration(stationName);
        setData((prev) => ({
          ...prev,
          policeStationOfRegistration: {
            mainDivision: value,
            subdivision: '',
            station: stationName,
          },
        }));
      } else {
        setData((prev) => ({
          ...prev,
          policeStationOfRegistration: {
            mainDivision: value,
            subdivision: '',
            station: '',
          },
        }));
      }
    } else {
      setData((prev) => ({
        ...prev,
        policeStationOfRegistration: {
          mainDivision: value,
          subdivision: '',
          station: '',
        },
      }));
    }
  };

  const handleSubdivisionRegistrationChange = (value: string) => {
    setSelectedSubdivisionRegistration(value);
    setSelectedStationRegistration('');
    setData((prev) => ({
      ...prev,
      policeStationOfRegistration: {
        ...prev.policeStationOfRegistration,
        subdivision: value,
        station: '',
      },
    }));
  };

  const handleStationRegistrationChange = (value: string) => {
    setSelectedStationRegistration(value);
    setData((prev) => ({
      ...prev,
      policeStationOfRegistration: {
        ...prev.policeStationOfRegistration,
        station: value,
      },
    }));
  };

  // Auto-fill 60/90 days based on sections (placeholder - will be implemented with rules)
  const calculateTimeLimit = (sections: Section[]): 60 | 90 => {
    // TODO: Implement rule-based calculation
    // For now, default to 90 days
    return 90;
  };

  // Update time limit when sections change
  useEffect(() => {
    if (data.sections.length > 0) {
      const timeLimit = calculateTimeLimit(data.sections);
      setData((prev) => ({ ...prev, seriousnessDays: timeLimit }));
    }
  }, [data.sections]);

  // Validation
  const numberConflict = useMemo(() => {
    const n = data.firNumber.trim();
    if (!n) return false;
    if (excludeNumberOnEdit && n === excludeNumberOnEdit) return false;
    return existingNumbers.includes(n);
  }, [data.firNumber, existingNumbers, excludeNumberOnEdit]);

  const hasAtLeastOneCompleteSection = useMemo(() => {
    return data.sections.some(
      (s) => s.act.trim() && s.section.trim() && s.offenseSummary.trim()
    );
  }, [data.sections]);

  const isValid =
    data.firNumber.trim().length > 0 &&
    hasAtLeastOneCompleteSection &&
    !!data.filingDate &&
    !!selectedMainDivRegistration &&
    !!selectedStationRegistration &&
    !!data.ioName.trim() &&
    !!data.ioMobile.trim() &&
    /^\d{10}$/.test(data.ioMobile.trim()) &&
    !numberConflict;

  const handleSave = () => {
    if (!isValid) return;
    const cleaned = data.sections
      .map((s) => ({
        act: s.act.trim(),
        section: s.section.trim(),
        offenseSummary: s.offenseSummary.trim(),
      }))
      .filter((s) => s.act && s.section && s.offenseSummary);
    onSave({ ...data, sections: cleaned });
  };

  const setCurrentDateTime = () => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);
    setData((prev) => ({ ...prev, filingDate: `${dateStr}T${timeStr}` }));
  };

  if (!open) return null;

  const title = initialData ? 'Edit FIR' : 'Add New FIR';

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="flex-shrink-0 px-8 pt-8 pb-6 border-b">
          <DialogTitle className="text-2xl font-semibold">{title}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="space-y-8">
            {/* Basic Information Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground border-b pb-2">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* FIR Number */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="firNumber" className="text-sm font-medium">
                    FIR Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="firNumber"
                    value={data.firNumber}
                    onChange={(e) => setData((prev) => ({ ...prev, firNumber: e.target.value }))}
                    placeholder="e.g., 129/2025"
                    className={numberConflict ? 'border-destructive' : ''}
                  />
                  {numberConflict && (
                    <p className="text-sm text-destructive mt-1">This FIR Number already exists.</p>
                  )}
                </div>

                {/* Police Station of Registration */}
                <div className="flex flex-col gap-3">
                  <Label className="text-sm font-medium">
                    Police Station of Registration <span className="text-destructive">*</span>
                  </Label>
                  <div className="space-y-3">
                    <Select
                      value={selectedMainDivRegistration}
                      onValueChange={handleMainDivRegistrationChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Main Division" />
                      </SelectTrigger>
                      <SelectContent>
                        {getMainDivisionsForRegistration().map((division) => (
                          <SelectItem key={division} value={division}>
                            {division}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {selectedMainDivRegistration && hasSubdivisions(selectedMainDivRegistration) && (
                      <Select
                        value={selectedSubdivisionRegistration}
                        onValueChange={handleSubdivisionRegistrationChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Subdivision" />
                        </SelectTrigger>
                        <SelectContent>
                          {getSubdivisions(selectedMainDivRegistration).map((subdivision) => (
                            <SelectItem key={subdivision} value={subdivision}>
                              {subdivision}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {selectedMainDivRegistration && (
                      <>
                        {hasSubdivisions(selectedMainDivRegistration) ? (
                          selectedSubdivisionRegistration && (
                            <Select
                              value={selectedStationRegistration}
                              onValueChange={handleStationRegistrationChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Station" />
                              </SelectTrigger>
                              <SelectContent>
                                {getStations(selectedMainDivRegistration, selectedSubdivisionRegistration).map(
                                  (station: any) => (
                                    <SelectItem key={station} value={station}>
                                      {station}
                                    </SelectItem>
                                  )
                                )}
                              </SelectContent>
                            </Select>
                          )
                        ) : (
                          hasSingleStation(selectedMainDivRegistration) ? (
                            <Input
                              value={selectedStationRegistration}
                              disabled
                              className="bg-muted"
                            />
                          ) : (
                            <Select
                              value={selectedStationRegistration}
                              onValueChange={handleStationRegistrationChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Station" />
                              </SelectTrigger>
                              <SelectContent>
                                {getDirectStations(selectedMainDivRegistration).map((station: any) => (
                                  <SelectItem key={station} value={station}>
                                    {station}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Date of Registration */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="filingDate" className="text-sm font-medium">
                      Date of Registration <span className="text-destructive">*</span>
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={setCurrentDateTime}
                      className="h-8 px-3 text-xs"
                    >
                      <Clock className="h-3 w-3 mr-1" />
                      Now
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      id="filingDate"
                      type="date"
                      value={data.filingDate.split('T')[0] || ''}
                      onChange={(e) => {
                        const dateValue = e.target.value;
                        const timeValue = data.filingDate.split('T')[1] || '00:00';
                        setData((prev) => ({ ...prev, filingDate: `${dateValue}T${timeValue}` }));
                      }}
                    />
                    <Input
                      type="time"
                      value={data.filingDate.split('T')[1] || '00:00'}
                      onChange={(e) => {
                        const dateValue = data.filingDate.split('T')[0] || '';
                        const timeValue = e.target.value;
                        setData((prev) => ({ ...prev, filingDate: `${dateValue}T${timeValue}` }));
                      }}
                    />
                  </div>
                </div>

                {/* Prescribed Time Limit */}
                <div className="flex flex-col gap-3">
                  <Label className="text-sm font-medium">Prescribed Time Limit for Disposal</Label>
                  <div className="flex items-center gap-6 pt-1">
                    {[60, 90].map((d) => (
                      <label key={d} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="radio"
                          name="seriousness"
                          value={d}
                          checked={data.seriousnessDays === d}
                          onChange={() => setData((prev) => ({ ...prev, seriousnessDays: d as 60 | 90 }))}
                          className="cursor-pointer"
                        />
                        {d} Days
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Auto-filled based on sections (can be manually overridden)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* IO Name */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="ioName" className="text-sm font-medium">
                    IO Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="ioName"
                    value={data.ioName}
                    onChange={(e) => setData((prev) => ({ ...prev, ioName: e.target.value }))}
                    placeholder="Investigating Officer Name"
                  />
                </div>

                {/* IO Mobile */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="ioMobile" className="text-sm font-medium">
                    IO Mobile Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="ioMobile"
                    value={data.ioMobile}
                    onChange={(e) => setData((prev) => ({ ...prev, ioMobile: e.target.value }))}
                    placeholder="10 digit mobile number"
                    maxLength={10}
                  />
                  {data.ioMobile && !/^\d{10}$/.test(data.ioMobile) && (
                    <p className="text-sm text-destructive mt-1">Mobile number must be exactly 10 digits</p>
                  )}
                </div>
              </div>
            </div>

            {/* Investigation Details Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground border-b pb-2">Investigation Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* SOC Visit */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="socVisit" className="text-sm font-medium">SOC Visit</Label>
                  <Select
                    value={data.socVisit}
                    onValueChange={(value: 'Visited' | 'Not Visited') =>
                      setData((prev) => ({ ...prev, socVisit: value }))
                    }
                  >
                    <SelectTrigger id="socVisit">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Visited">Visited</SelectItem>
                      <SelectItem value="Not Visited">Not Visited</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* FSL Visit */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="fslVisit" className="text-sm font-medium">FSL Visit</Label>
                  <Select
                    value={data.fslVisit}
                    onValueChange={(value: 'Yes' | 'No' | 'Not Required') =>
                      setData((prev) => ({ ...prev, fslVisit: value }))
                    }
                  >
                    <SelectTrigger id="fslVisit">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                      <SelectItem value="Not Required">Not Required</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* ESakshay ID Created */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="esakshayIdCreated" className="text-sm font-medium">ESakshay ID Created</Label>
                  <Select
                    value={data.esakshayIdCreated.status}
                    onValueChange={(value: 'Yes' | 'NO') =>
                      setData((prev) => ({
                        ...prev,
                        esakshayIdCreated: { ...prev.esakshayIdCreated, status: value },
                      }))
                    }
                  >
                    <SelectTrigger id="esakshayIdCreated">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                  {data.esakshayIdCreated.status === 'Yes' && (
                    <Input
                      type="date"
                      value={data.esakshayIdCreated.date || ''}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          esakshayIdCreated: { ...prev.esakshayIdCreated, date: e.target.value },
                        }))
                      }
                      className="mt-2"
                    />
                  )}
                </div>

                {/* ESakshay Linked */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="esakshayLinked" className="text-sm font-medium">ESakshay Linked with FIR?</Label>
                  <Select
                    value={data.esakshayLinked}
                    onValueChange={(value: 'Yes' | 'No') =>
                      setData((prev) => ({ ...prev, esakshayLinked: value }))
                    }
                  >
                    <SelectTrigger id="esakshayLinked">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Accused Arrested */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="accusedArrested" className="text-sm font-medium">Accused Arrested</Label>
                  <Select
                    value={data.accusedArrested.status}
                    onValueChange={(value: 'Yes' | 'After Investigation' | 'Not Required') =>
                      setData((prev) => ({
                        ...prev,
                        accusedArrested: { ...prev.accusedArrested, status: value },
                      }))
                    }
                  >
                    <SelectTrigger id="accusedArrested">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="After Investigation">After Investigation</SelectItem>
                      <SelectItem value="Not Required">Not Required</SelectItem>
                    </SelectContent>
                  </Select>
                  {data.accusedArrested.status === 'Yes' && (
                    <Input
                      type="date"
                      value={data.accusedArrested.date || ''}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          accusedArrested: { ...prev.accusedArrested, date: e.target.value },
                        }))
                      }
                      className="mt-2"
                    />
                  )}
                </div>

                {/* CRPI Collected */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="crpiCollected" className="text-sm font-medium">CRPI Collected</Label>
                  <Select
                    value={data.crpiCollected}
                    onValueChange={(value: 'Yes' | 'No') =>
                      setData((prev) => ({ ...prev, crpiCollected: value }))
                    }
                  >
                    <SelectTrigger id="crpiCollected">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* NAFIS Collected */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="nafisCollected" className="text-sm font-medium">NAFIS Collected</Label>
                  <Select
                    value={data.nafisCollected}
                    onValueChange={(value: 'Yes' | 'No') =>
                      setData((prev) => ({ ...prev, nafisCollected: value }))
                    }
                  >
                    <SelectTrigger id="nafisCollected">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Date of Disposal */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="disposal" className="text-sm font-medium">Date of Disposal</Label>
                  <Select
                    value={data.disposal.status}
                    onValueChange={(value: 'Yes' | 'No') =>
                      setData((prev) => ({
                        ...prev,
                        disposal: { ...prev.disposal, status: value },
                      }))
                    }
                  >
                    <SelectTrigger id="disposal">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                  {data.disposal.status === 'Yes' && (
                    <div className="space-y-3 mt-2">
                      <Input
                        type="date"
                        value={data.disposal.date || ''}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            disposal: { ...prev.disposal, date: e.target.value },
                          }))
                        }
                      />
                      <Select
                        value={data.disposal.disposalStatus || 'Registered'}
                        onValueChange={(value: 'Registered' | 'Chargesheeted' | 'Finalized') =>
                          setData((prev) => ({
                            ...prev,
                            disposal: { ...prev.disposal, disposalStatus: value },
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Disposal Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Registered">Registered</SelectItem>
                          <SelectItem value="Chargesheeted">Chargesheeted</SelectItem>
                          <SelectItem value="Finalized">Finalized</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Legal Information Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground border-b pb-2">Legal Information</h3>

              <div className="flex flex-col gap-4">
                <Label className="text-sm font-medium">
                  Act(s) & Section(s) with Offense Summary <span className="text-destructive">*</span>
                </Label>
                <div className="space-y-4">
                  {data.sections.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 p-4 bg-muted/30 rounded-lg border">
                      <Select
                        value={row.act}
                        onValueChange={(value) => {
                          const next = [...data.sections];
                          next[idx] = { ...next[idx], act: value };
                          setData((prev) => ({ ...prev, sections: next }));
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Act" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BNSS">BNSS</SelectItem>
                          <SelectItem value="IPC">IPC</SelectItem>
                          <SelectItem value="NDPS Act">NDPS Act</SelectItem>
                          <SelectItem value="Arms Act">Arms Act</SelectItem>
                          <SelectItem value="IT Act">IT Act</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder='Section e.g., "302", "8(c)"'
                        value={row.section}
                        onChange={(e) => {
                          const next = [...data.sections];
                          next[idx] = { ...next[idx], section: e.target.value };
                          setData((prev) => ({ ...prev, sections: next }));
                        }}
                      />
                      <Input
                        placeholder="Offense Summary (1 word)"
                        value={row.offenseSummary}
                        onChange={(e) => {
                          const next = [...data.sections];
                          next[idx] = { ...next[idx], offenseSummary: e.target.value };
                          setData((prev) => ({ ...prev, sections: next }));
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          const next = data.sections.filter((_, i) => i !== idx);
                          setData((prev) => ({
                            ...prev,
                            sections: next.length > 0 ? next : [{ act: 'BNSS', section: '', offenseSummary: '' }],
                          }));
                        }}
                        className="shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setData((prev) => ({
                      ...prev,
                      sections: [...prev.sections, { act: 'BNSS', section: '', offenseSummary: '' }],
                    }))
                  }
                  className="w-full sm:w-auto"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Section
                </Button>
                <p className="text-xs text-muted-foreground">
                  Add at least one complete Act/Section/Offense Summary combination. All three fields are required.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 px-8 py-6 border-t bg-muted/30 flex items-center justify-end gap-4">
          <Button variant="outline" onClick={onClose} className="min-w-[100px]">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!isValid} className="min-w-[100px]">
            Save FIR
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

