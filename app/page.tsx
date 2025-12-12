'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import FIRModal from '@/components/fir/FIRModal';
import FIRTable from '@/components/fir/FIRTable';
import { firAPI } from '@/services/api';
import type { FIRFormData } from '@/types/fir';

export default function HomePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [firs, setFirs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [existingNumbers, setExistingNumbers] = useState<string[]>([]);

  const fetchFIRs = async () => {
    try {
      setLoading(true);
      const response = await firAPI.getAllFIRs({ limit: 1000 });
      if (response.success && response.data) {
        setFirs(response.data);
        setExistingNumbers(response.data.map((fir: any) => fir.firNumber));
      }
    } catch (error) {
      console.error('Error fetching FIRs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFIRs();
  }, []);

  const handleSave = async (data: FIRFormData) => {
    try {
      const policeStationName = `${data.policeStationOfRegistration.station} (${data.policeStationOfRegistration.mainDivision})`;
      
      const firData = {
        firNumber: data.firNumber.trim(),
        sections: data.sections,
        policeStation: policeStationName,
        filingDate: new Date(data.filingDate).toISOString(),
        seriousnessDays: data.seriousnessDays,
        ioName: data.ioName.trim(),
        ioMobile: data.ioMobile.trim(),
        socVisit: data.socVisit,
        fslVisit: data.fslVisit,
        esakshayIdCreated: data.esakshayIdCreated,
        esakshayLinked: data.esakshayLinked,
        accusedArrested: data.accusedArrested,
        crpiCollected: data.crpiCollected,
        nafisCollected: data.nafisCollected,
        disposal: data.disposal,
      };

      const response = await firAPI.createFIR(firData);
      
      if (response.success) {
        setModalOpen(false);
        fetchFIRs();
      } else {
        alert(response.message || 'Failed to create FIR');
      }
    } catch (error: any) {
      console.error('Error saving FIR:', error);
      alert(error.message || 'Failed to save FIR');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Investigation Monitor</h1>
            <p className="text-muted-foreground mt-1">FIR Management System</p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add New FIR
          </Button>
        </div>

        <Card className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading FIRs...</p>
            </div>
          ) : firs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No FIRs found.</p>
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First FIR
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">FIR Records ({firs.length})</h2>
              </div>
              <FIRTable firs={firs} onRefresh={fetchFIRs} />
            </div>
          )}
        </Card>
      </div>

      <FIRModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        existingNumbers={existingNumbers}
      />
    </div>
  );
}
