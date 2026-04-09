import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Stethoscope, CalendarCheck, Users } from "lucide-react";

const AdminDashboard = () => {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New hospital form
  const [hName, setHName] = useState("");
  const [hAddress, setHAddress] = useState("");
  const [hCity, setHCity] = useState("");
  const [hState, setHState] = useState("");

  // New doctor form
  const [dName, setDName] = useState("");
  const [dSpec, setDSpec] = useState("");
  const [dQual, setDQual] = useState("");
  const [dExp, setDExp] = useState("");
  const [dHospital, setDHospital] = useState("");
  const [dSlots, setDSlots] = useState("");

  const fetchAll = async () => {
    const [{ data: h }, { data: d }, { data: a }] = await Promise.all([
      supabase.from("hospitals").select("*").order("created_at", { ascending: false }),
      supabase.from("doctors").select("*, hospitals(name)").order("created_at", { ascending: false }),
      supabase.from("appointments").select("*, doctors(name, specialization), hospitals(name)").order("created_at", { ascending: false }).limit(50),
    ]);
    setHospitals(h || []);
    setDoctors(d || []);
    setAppointments(a || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const addHospital = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("hospitals").insert({
      name: hName, address: hAddress, city: hCity, state: hState,
    });
    if (error) toast.error("Failed to add hospital");
    else {
      toast.success("Hospital added!");
      setHName(""); setHAddress(""); setHCity(""); setHState("");
      fetchAll();
    }
  };

  const addDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    const slots = dSlots.split(",").map((s) => s.trim()).filter(Boolean);
    const { error } = await supabase.from("doctors").insert({
      name: dName, specialization: dSpec, qualification: dQual,
      experience: parseInt(dExp) || 0, hospital_id: dHospital || null,
      available_slots: slots,
    });
    if (error) toast.error("Failed to add doctor");
    else {
      toast.success("Doctor added!");
      setDName(""); setDSpec(""); setDQual(""); setDExp(""); setDHospital(""); setDSlots("");
      fetchAll();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-foreground">Admin Dashboard</h1>
      <p className="mt-1 text-muted-foreground">Manage hospitals, doctors, and appointments.</p>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { icon: Building2, label: "Hospitals", count: hospitals.length },
          { icon: Stethoscope, label: "Doctors", count: doctors.length },
          { icon: CalendarCheck, label: "Appointments", count: appointments.length },
          { icon: Users, label: "Active", count: appointments.filter((a: any) => a.status === "confirmed").length },
        ].map(({ icon: Icon, label, count }) => (
          <div key={label} className="rounded-xl border bg-card p-4 text-center">
            <Icon className="mx-auto h-6 w-6 text-secondary" />
            <p className="mt-2 font-display text-2xl font-bold text-card-foreground">{count}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="hospitals" className="mt-8">
        <TabsList>
          <TabsTrigger value="hospitals">Hospitals</TabsTrigger>
          <TabsTrigger value="doctors">Doctors</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
        </TabsList>

        <TabsContent value="hospitals" className="space-y-6">
          <form onSubmit={addHospital} className="rounded-xl border bg-card p-5 space-y-3">
            <h3 className="font-body font-semibold text-card-foreground">Add Hospital</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label>Name</Label><Input value={hName} onChange={(e) => setHName(e.target.value)} required /></div>
              <div><Label>Address</Label><Input value={hAddress} onChange={(e) => setHAddress(e.target.value)} required /></div>
              <div><Label>City</Label><Input value={hCity} onChange={(e) => setHCity(e.target.value)} required /></div>
              <div><Label>State</Label><Input value={hState} onChange={(e) => setHState(e.target.value)} required /></div>
            </div>
            <Button type="submit" size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">Add Hospital</Button>
          </form>
          <div className="space-y-2">
            {hospitals.map((h: any) => (
              <div key={h.id} className="flex items-center justify-between rounded-lg border bg-card p-3">
                <div>
                  <p className="font-medium text-card-foreground">{h.name}</p>
                  <p className="text-xs text-muted-foreground">{h.city}, {h.state}</p>
                </div>
                <Badge variant={h.is_active ? "default" : "destructive"}>{h.is_active ? "Active" : "Inactive"}</Badge>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="doctors" className="space-y-6">
          <form onSubmit={addDoctor} className="rounded-xl border bg-card p-5 space-y-3">
            <h3 className="font-body font-semibold text-card-foreground">Add Doctor</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label>Name</Label><Input value={dName} onChange={(e) => setDName(e.target.value)} required /></div>
              <div><Label>Specialization</Label><Input value={dSpec} onChange={(e) => setDSpec(e.target.value)} required /></div>
              <div><Label>Qualification</Label><Input value={dQual} onChange={(e) => setDQual(e.target.value)} required /></div>
              <div><Label>Experience (years)</Label><Input type="number" value={dExp} onChange={(e) => setDExp(e.target.value)} required /></div>
              <div>
                <Label>Hospital</Label>
                <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={dHospital} onChange={(e) => setDHospital(e.target.value)}>
                  <option value="">Select hospital</option>
                  {hospitals.map((h: any) => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              </div>
              <div><Label>Slots (comma-separated)</Label><Input placeholder="09:00, 09:30, 10:00" value={dSlots} onChange={(e) => setDSlots(e.target.value)} /></div>
            </div>
            <Button type="submit" size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">Add Doctor</Button>
          </form>
          <div className="space-y-2">
            {doctors.map((d: any) => (
              <div key={d.id} className="flex items-center justify-between rounded-lg border bg-card p-3">
                <div>
                  <p className="font-medium text-card-foreground">{d.name}</p>
                  <p className="text-xs text-muted-foreground">{d.specialization} • {d.hospitals?.name || "No hospital"}</p>
                </div>
                <Badge variant="secondary">{d.experience} yrs</Badge>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="appointments" className="space-y-2">
          {appointments.map((a: any) => (
            <div key={a.id} className="flex items-center justify-between rounded-lg border bg-card p-3">
              <div>
                <p className="font-medium text-card-foreground">{a.patient_name}</p>
                <p className="text-xs text-muted-foreground">
                  {a.doctors?.name} • {a.appointment_date} {a.time_slot}
                </p>
              </div>
              <Badge className={a.status === "confirmed" ? "bg-success text-success-foreground" : a.status === "cancelled" ? "bg-destructive text-destructive-foreground" : ""}>{a.status}</Badge>
            </div>
          ))}
          {appointments.length === 0 && <p className="text-sm text-muted-foreground">No appointments yet.</p>}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
