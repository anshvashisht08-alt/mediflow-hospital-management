"use client";

import {
  X,
  UserRound,
  Stethoscope,
  Bed,
  AlertCircle,
  CalendarDays,
  Phone,
  FileText,
  Pill,
  ShieldCheck,
} from "lucide-react";

export type PatientFormData = {
  name: string;
  age: string;
  gender: string;
  phone: string;
  blood: string;
  problem: string;
  doctor: string;
  room: string;
  priority: string;
  admissionDate: string;
  insurance: string;
  medication: string;
  testResult: string;
};

export default function PatientForm({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (patient: PatientFormData) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">

      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl">

        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-7 py-5 flex items-center justify-between">

          <div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <UserRound size={22} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Register New Patient
                </h2>

                <p className="text-sm text-slate-400">
                  Add patient information to hospital records
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-500"
          >
            <X size={21} />
          </button>

        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();

            const form = new FormData(e.currentTarget);

            const patient: PatientFormData = {
              name: String(form.get("name") || ""),
              age: String(form.get("age") || ""),
              gender: String(form.get("gender") || ""),
              phone: String(form.get("phone") || ""),
              blood: String(form.get("blood") || ""),
              problem: String(form.get("problem") || ""),
              doctor: String(form.get("doctor") || ""),
              room: String(form.get("room") || ""),
              priority: String(form.get("priority") || ""),
              admissionDate: String(form.get("admissionDate") || ""),
              insurance: String(form.get("insurance") || ""),
              medication: String(form.get("medication") || ""),
              testResult: String(form.get("testResult") || ""),
            };

            onSave(patient);
          }}
        >

          <div className="p-7 space-y-8">

            {/* Personal Information */}
            <section>

              <SectionTitle
                icon={<UserRound size={18} />}
                title="Personal Information"
                subtitle="Basic information about the patient"
              />

              <div className="grid grid-cols-2 gap-5">

                <Field
                  name="name"
                  label="Patient Name"
                  placeholder="e.g. Rahul Sharma"
                  required
                />

                <Field
                  name="phone"
                  label="Phone Number"
                  placeholder="+91 98765 43210"
                  icon={<Phone size={16} />}
                  required
                />

                <Field
                  name="age"
                  label="Age"
                  placeholder="e.g. 32"
                  type="number"
                  required
                />

                <Select
                  name="gender"
                  label="Gender"
                  options={["Male", "Female", "Other"]}
                />

                <Select
                  name="blood"
                  label="Blood Group"
                  options={[
                    "A+",
                    "A-",
                    "B+",
                    "B-",
                    "AB+",
                    "AB-",
                    "O+",
                    "O-",
                  ]}
                />

              </div>

            </section>

            {/* Medical Information */}
            <section>

              <SectionTitle
                icon={<Stethoscope size={18} />}
                title="Medical Information"
                subtitle="Diagnosis and treatment information"
              />

              <div className="grid grid-cols-2 gap-5">

                <div className="col-span-2">
                  <Field
                    name="problem"
                    label="Primary Problem / Medical Condition"
                    placeholder="e.g. Chest pain, Diabetes, Fracture..."
                    icon={<AlertCircle size={16} />}
                    required
                  />
                </div>

                <Select
                  name="doctor"
                  label="Assigned Doctor"
                  options={[
                    "Dr. Amit Verma",
                    "Dr. Neha Kapoor",
                    "Dr. Raj Mehta",
                    "Dr. Priya Sharma",
                    "Dr. Arjun Singh",
                  ]}
                />

                <Select
                  name="priority"
                  label="Admission Priority"
                  options={[
                    "Emergency",
                    "Urgent",
                    "Normal",
                  ]}
                />

              </div>

            </section>

            {/* Room & Admission */}
            <section>

              <SectionTitle
                icon={<Bed size={18} />}
                title="Admission & Room"
                subtitle="Hospital stay and bed allocation"
              />

              <div className="grid grid-cols-2 gap-5">

                <Field
                  name="room"
                  label="Room / Bed Number"
                  placeholder="e.g. ICU-204 / Bed 2"
                  icon={<Bed size={16} />}
                />

                <Field
                  name="admissionDate"
                  label="Admission Date"
                  type="date"
                  icon={<CalendarDays size={16} />}
                />

              </div>

            </section>

            {/* Treatment */}
            <section>

              <SectionTitle
                icon={<FileText size={18} />}
                title="Treatment Details"
                subtitle="Current treatment and investigation details"
              />

              <div className="grid grid-cols-2 gap-5">

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    Current Medication
                  </label>

                  <div className="relative mt-2">
                    <Pill
                      size={16}
                      className="absolute left-3 top-3 text-slate-400"
                    />

                    <textarea
                      name="medication"
                      placeholder="e.g. Paracetamol 500mg..."
                      className="w-full min-h-[100px] pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 resize-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    Test Results
                  </label>

                  <div className="relative mt-2">
                    <FileText
                      size={16}
                      className="absolute left-3 top-3 text-slate-400"
                    />

                    <textarea
                      name="testResult"
                      placeholder="e.g. Blood test, MRI, X-Ray..."
                      className="w-full min-h-[100px] pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 resize-none"
                    />
                  </div>
                </div>

              </div>

            </section>

            {/* Insurance */}
            <section>

              <SectionTitle
                icon={<ShieldCheck size={18} />}
                title="Insurance"
                subtitle="Insurance provider information"
              />

              <Field
                name="insurance"
                label="Insurance Provider"
                placeholder="e.g. Star Health, HDFC Ergo, Self Pay"
              />

            </section>

          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-white border-t border-slate-100 px-7 py-5 flex justify-end gap-3">

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-semibold shadow-sm"
            >
              Register Patient
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}

function SectionTitle({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-5">

      <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
        {icon}
      </div>

      <div>
        <h3 className="font-bold text-slate-900">
          {title}
        </h3>

        <p className="text-xs text-slate-400">
          {subtitle}
        </p>
      </div>

    </div>
  );
}

function Field({
  name,
  label,
  placeholder,
  type = "text",
  icon,
  required = false,
}: {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  icon?: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-sm font-semibold text-slate-700">
        {label}

        {required && (
          <span className="text-red-500 ml-1">*</span>
        )}
      </label>

      <div className="relative mt-2">

        {icon && (
          <div className="absolute left-3 top-3 text-slate-400">
            {icon}
          </div>
        )}

        <input
          name={name}
          type={type}
          placeholder={placeholder}
          required={required}
          className={`w-full ${
            icon ? "pl-10" : "px-4"
          } py-3 border border-slate-200 rounded-xl outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100`}
        />

      </div>
    </div>
  );
}

function Select({
  name,
  label,
  options,
}: {
  name: string;
  label: string;
  options: string[];
}) {
  return (
    <div>

      <label className="text-sm font-semibold text-slate-700">
        {label}
      </label>

      <select
        name={name}
        className="w-full mt-2 px-4 py-3 border border-slate-200 rounded-xl bg-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
        defaultValue={options[0]}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

    </div>
  );
}