import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: number;
  available_slots: string[];
  hospital_id: string | null;
}

import { departments } from "@/lib/data";

const BookAppointment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [department, setDepartment] = useState("");
  const [doctorId, setDoctorId] = useState(searchParams.get("doctor") || "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      const { data } = await supabase.from("doctors").select("*").eq("is_active", true);
      setDoctors((data as Doctor[]) || []);
    };
    fetchDoctors();
  }, []);

  useEffect(() => {
    // Auto-set department from pre-selected doctor
    if (doctorId && !department) {
      const doc = doctors.find((d) => d.id === doctorId);
      if (doc) setDepartment(doc.specialization);
    }
  }, [doctorId, doctors, department]);

  useEffect(() => {
    // Fetch booked slots for selected doctor and date
    if (!doctorId || !date) return;
    const fetchBooked = async () => {
      const { data } = await supabase
        .from("appointments")
        .select("time_slot")
        .eq("doctor_id", doctorId)
        .eq("appointment_date", date)
        .neq("status", "cancelled");
      setBookedSlots((data || []).map((a: any) => a.time_slot));
    };
    fetchBooked();
  }, [doctorId, date]);

  // Load profile info
  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        if (data.full_name) setName(data.full_name);
        if (data.phone) setPhone(data.phone);
      }
    };
    fetchProfile();
  }, [user]);

  const filteredDoctors = department ? doctors.filter((d) => d.specialization === department) : doctors;
  const selectedDoctor = doctors.find((d) => d.id === doctorId);
  const availableSlots = selectedDoctor
    ? (selectedDoctor.available_slots || []).filter((slot) => !bookedSlots.includes(slot))
    : [];
  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to book an appointment");
      navigate("/login");
      return;
    }
    if (!name || !phone || !doctorId || !date || !time) {
      toast.error("Please fill all fields");
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("appointments").insert({
      user_id: user.id,
      doctor_id: doctorId,
      hospital_id: selectedDoctor?.hospital_id || null,
      appointment_date: date,
      time_slot: time,
      patient_name: name,
      patient_phone: phone,
    });
    setLoading(false);
    if (error) {
      if (error.code === "23505") {
        toast.error("This time slot is already booked!");
      } else {
        toast.error("Failed to book appointment");
      }
      return;
    }
    toast.success("Appointment booked successfully!", {
      description: `${selectedDoctor?.name} on ${date} at ${time}`,
    });
    navigate("/appointments");
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-foreground">Book an Appointment</h1>
      <p className="mt-2 text-muted-foreground">Fill in your details and select a time slot.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="rounded-xl border bg-card p-5 space-y-4">
          <h3 className="font-body font-semibold text-card-foreground">Patient Details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 space-y-4">
          <h3 className="font-body font-semibold text-card-foreground">Select Doctor</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Department</Label>
              <Select value={department} onValueChange={(v) => { setDepartment(v); setDoctorId(""); setTime(""); }}>
                <SelectTrigger><SelectValue placeholder="Choose department" /></SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Doctor</Label>
              <Select value={doctorId} onValueChange={(v) => { setDoctorId(v); setTime(""); }}>
                <SelectTrigger><SelectValue placeholder="Choose doctor" /></SelectTrigger>
                <SelectContent>
                  {filteredDoctors.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name} — {d.specialization}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {selectedDoctor && (
            <div className="rounded-lg bg-muted p-3 text-sm">
              <p className="font-medium text-foreground">{selectedDoctor.name}</p>
              <p className="text-muted-foreground">{selectedDoctor.qualification} • {selectedDoctor.experience} yrs exp</p>
            </div>
          )}
        </div>

        <div className="rounded-xl border bg-card p-5 space-y-4">
          <h3 className="font-body font-semibold text-card-foreground">Select Date & Time</h3>
          <div>
            <Label htmlFor="date">Appointment Date</Label>
            <Input id="date" type="date" min={today} value={date} onChange={(e) => { setDate(e.target.value); setTime(""); }} />
          </div>
          {date && doctorId && (
            <div>
              <Label>Available Time Slots</Label>
              {availableSlots.length === 0 ? (
                <p className="mt-2 text-sm text-destructive">No slots available for this date.</p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTime(slot)}
                      className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                        time === slot
                          ? "border-secondary bg-secondary text-secondary-foreground"
                          : "border-border bg-background text-foreground hover:border-secondary/50"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold"
          disabled={!name || !phone || !doctorId || !date || !time || loading}
        >
          <CheckCircle2 className="mr-2 h-5 w-5" />
          {loading ? "Booking..." : "Confirm Appointment"}
        </Button>
      </form>
    </div>
  );
};

export default BookAppointment;
