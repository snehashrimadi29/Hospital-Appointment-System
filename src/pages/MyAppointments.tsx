import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CalendarPlus, XCircle } from "lucide-react";
import { toast } from "sonner";

interface AppointmentRow {
  id: string;
  appointment_date: string;
  time_slot: string;
  status: string;
  patient_name: string;
  patient_phone: string;
  created_at: string;
  doctors: { name: string; specialization: string } | null;
  hospitals: { name: string } | null;
}

const statusColors: Record<string, string> = {
  confirmed: "bg-success text-success-foreground",
  pending: "bg-accent text-accent-foreground",
  cancelled: "bg-destructive text-destructive-foreground",
};

const MyAppointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("appointments")
      .select("*, doctors(name, specialization), hospitals(name)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setAppointments((data as unknown as AppointmentRow[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  const cancelAppointment = async (id: string) => {
    const { error } = await supabase
      .from("appointments")
      .update({ status: "cancelled" })
      .eq("id", id);
    if (error) {
      toast.error("Failed to cancel appointment");
    } else {
      toast.success("Appointment cancelled");
      fetchAppointments();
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">My Appointments</h1>
          <p className="mt-1 text-muted-foreground">View and manage your booked appointments.</p>
        </div>
        <Button asChild className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
          <Link to="/book"><CalendarPlus className="mr-2 h-4 w-4" /> New Booking</Link>
        </Button>
      </div>

      {appointments.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-5xl">📋</p>
          <h3 className="mt-4 font-display text-xl font-semibold text-foreground">No appointments yet</h3>
          <p className="mt-2 text-muted-foreground">Book your first appointment to get started.</p>
          <Button asChild className="mt-6 bg-secondary text-secondary-foreground hover:bg-secondary/90">
            <Link to="/book">Book Now</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {appointments.map((appt) => (
            <div key={appt.id} className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-card-foreground">{(appt.doctors as any)?.name || "Unknown"}</p>
                <p className="text-sm text-muted-foreground">{(appt.doctors as any)?.specialization}</p>
                {appt.hospitals && <p className="text-xs text-muted-foreground">🏥 {(appt.hospitals as any)?.name}</p>}
                <p className="mt-1 text-sm text-foreground">📅 {appt.appointment_date} &nbsp; 🕐 {appt.time_slot}</p>
                <p className="text-sm text-muted-foreground">Patient: {appt.patient_name} • {appt.patient_phone}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={statusColors[appt.status] || ""}>{appt.status}</Badge>
                {appt.status === "confirmed" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive border-destructive/30 hover:bg-destructive/10"
                    onClick={() => cancelAppointment(appt.id)}
                  >
                    <XCircle className="mr-1 h-4 w-4" /> Cancel
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
