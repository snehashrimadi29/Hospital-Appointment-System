export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: number;
  available_slots: string[];
  image_url: string | null;
  hospital_id: string | null;
}

export interface Appointment {
  id: string;
  user_id: string;
  doctor_id: string;
  hospital_id: string | null;
  appointment_date: string;
  time_slot: string;
  status: string;
  patient_name: string;
  patient_phone: string;
  notes: string | null;
  created_at: string;
}

export const departments = [
  "General Medicine",
  "Cardiology",
  "General Surgery",
  "Orthopedics",
  "Pediatrics",
  "Gynecology",
  "Dermatology",
  "ENT",
  "Ophthalmology",
  "Pulmonology",
  "Oncology",
];
