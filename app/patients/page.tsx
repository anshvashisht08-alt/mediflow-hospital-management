"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Plus,
  Search,
  UserRound,
  Phone,
  Eye,
  Pencil,
  X,
} from "lucide-react";
import PatientForm, {
  PatientFormData,
} from "./patient-form";

type Patient = PatientFormData & {
  id: string;
  status: "Active" | "Inactive";
};

const initialPatients: Patient[] = [
  {
    id: "PT-1001",
    name: "Rahul Sharma",
    age: "32",
    gender: "Male",
    phone: "+91 98765 43210",
    blood: "B+",
    problem: "Chest Pain",
    doctor: "Dr. Amit Verma",
    room: "CCU-204",
    priority: "Urgent",
    admissionDate: "2026-08-18",
    insurance: "Star Health",
    medication: "Aspirin 75mg",
    testResult: "ECG monitoring",
    status: "Active",
  },
  {
    id: "PT-1002",
    name: "Priya Singh",
    age: "28",
    gender: "Female",
    phone: "+91 98765 12345",
    blood: "O+",
    problem: "Migraine",
    doctor: "Dr. Neha Kapoor",
    room: "N-112",
    priority: "Normal",
    admissionDate: "2026-08-17",
    insurance: "HDFC Ergo",
    medication: "Prescribed medication",
    testResult: "MRI scheduled",
    status: "Active",
  },
  {
    id: "PT-1003",
    name: "Arjun Kumar",
    age: "45",
    gender: "Male",
    phone: "+91 98123 45678",
    blood: "A+",
    problem: "Fracture",
    doctor: "Dr. Raj Mehta",
    room: "O-305",
    priority: "Urgent",
    admissionDate: "2026-08-16",
    insurance: "Self Pay",
    medication: "Pain management",
    testResult: "X-Ray completed",
    status: "Active",
  },
  {
    id: "PT-1004",
    name: "Ananya Verma",
    age: "36",
    gender: "Female",
    phone: "+91 99887 66554",
    blood: "AB+",
    problem: "Diabetes",
    doctor: "Dr. Priya Sharma",
    room: "G-108",
    priority: "Normal",
    admissionDate: "2026-08-10",
    insurance: "ICICI Lombard",
    medication: "Metformin",
    testResult: "Blood glucose monitored",
    status: "Inactive",
  },
  {
    id: "PT-1005",
    name: "Vikash Yadav",
    age: "51",
    gender: "Male",
    phone: "+91 98711 22334",
    blood: "O-",
    problem: "Hypertension",
    doctor: "Dr. Amit Verma",
    room: "C-218",
    priority: "Normal",
    admissionDate: "2026-08-12",
    insurance: "Star Health",
    medication: "BP medication",
    testResult: "BP monitoring",
    status: "Active",
  },
];

export default function PatientsPage() {
  const [patients, setPatients] =
    useState<Patient[]>(initialPatients);

  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [selectedPatient, setSelectedPatient] =
    useState<Patient | null>(null);

  const filteredPatients = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) {
      return patients;
    }

    return patients.filter((patient) =>
      [
        patient.name,
        patient.id,
        patient.phone,
        patient.blood,
        patient.problem,
        patient.doctor,
        patient.room,
        patient.priority,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [patients, search]);

  function handleAddPatient(data: PatientFormData) {
    const nextNumber = patients.length + 1001;

    const newPatient: Patient = {
      ...data,
      id: `PT-${nextNumber}`,
      status: "Active",
    };

    setPatients((current) => [newPatient, ...current]);
    setShowForm(false);
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">

        <div className="flex items-center gap-4">

          <button
            onClick={() => window.history.back()}
            className="p-2.5 bg-white rounded-xl shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Patients
            </h1>

            <p className="text-slate-500 mt-1">
              Manage hospital patients and their medical information
            </p>
          </div>

        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 text-white px-5 py-3 rounded-xl font-semibold shadow-sm"
        >
          <Plus size={19} />
          Add Patient
        </button>

      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-4 gap-5 mb-7">

        <Stat
          title="Total Patients"
          value={patients.length.toLocaleString()}
          icon={<UserRound />}
        />

        <Stat
          title="Active Patients"
          value={patients.filter(
            (patient) => patient.status === "Active"
          ).length.toLocaleString()}
          icon={<UserRound />}
        />

        <Stat
          title="Urgent / Emergency"
          value={patients.filter(
            (patient) =>
              patient.priority === "Urgent" ||
              patient.priority === "Emergency"
          ).length.toLocaleString()}
          icon={<Phone />}
        />

        <Stat
          title="Search Results"
          value={filteredPatients.length.toLocaleString()}
          icon={<Search />}
        />

      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

        {/* TABLE HEADER */}
        <div className="p-5 border-b flex items-center justify-between">

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Patient Directory
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              {patients.length} registered patients
            </p>
          </div>

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              type="text"
              placeholder="Search name, problem, doctor..."
              className="w-80 pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            )}

          </div>

        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">

          <table className="w-full">

            <thead>
              <tr className="bg-slate-50 text-left text-sm text-slate-500">

                <th className="px-6 py-4">
                  Patient
                </th>

                <th className="px-6 py-4">
                  ID
                </th>

                <th className="px-6 py-4">
                  Problem
                </th>

                <th className="px-6 py-4">
                  Doctor
                </th>

                <th className="px-6 py-4">
                  Room
                </th>

                <th className="px-6 py-4">
                  Priority
                </th>

                <th className="px-6 py-4">
                  Status
                </th>

                <th className="px-6 py-4">
                  Actions
                </th>

              </tr>
            </thead>

            <tbody>

              {filteredPatients.map((patient) => (

                <tr
                  key={patient.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >

                  {/* PATIENT */}
                  <td className="px-6 py-4">

                    <div className="flex items-center gap-3">

                      <div className="w-10 h-10 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center">
                        <UserRound size={18} />
                      </div>

                      <div>

                        <p className="font-semibold text-slate-800">
                          {patient.name}
                        </p>

                        <p className="text-xs text-slate-400">
                          {patient.age} yrs • {patient.gender}
                        </p>

                      </div>

                    </div>

                  </td>

                  {/* ID */}
                  <td className="px-6 py-4">

                    <span className="text-sm font-semibold text-slate-600">
                      {patient.id}
                    </span>

                  </td>

                  {/* PROBLEM */}
                  <td className="px-6 py-4">

                    <p className="text-sm font-medium text-slate-700">
                      {patient.problem}
                    </p>

                    <p className="text-xs text-slate-400">
                      Blood: {patient.blood}
                    </p>

                  </td>

                  {/* DOCTOR */}
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {patient.doctor}
                  </td>

                  {/* ROOM */}
                  <td className="px-6 py-4">

                    <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium">
                      {patient.room || "Not assigned"}
                    </span>

                  </td>

                  {/* PRIORITY */}
                  <td className="px-6 py-4">

                    <PriorityBadge
                      priority={patient.priority}
                    />

                  </td>

                  {/* STATUS */}
                  <td className="px-6 py-4">

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        patient.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {patient.status}
                    </span>

                  </td>

                  {/* ACTIONS */}
                  <td className="px-6 py-4">

                    <div className="flex gap-2">

                      <button
                        onClick={() =>
                          setSelectedPatient(patient)
                        }
                        className="p-2 rounded-lg bg-slate-100 hover:bg-cyan-100 hover:text-cyan-600"
                        title="View patient"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        onClick={() =>
                          setSelectedPatient(patient)
                        }
                        className="p-2 rounded-lg bg-slate-100 hover:bg-blue-100 hover:text-blue-600"
                        title="Edit patient"
                      >
                        <Pencil size={17} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredPatients.length === 0 && (

            <div className="py-16 text-center">

              <Search
                size={35}
                className="mx-auto text-slate-300"
              />

              <p className="mt-4 font-semibold text-slate-700">
                No patients found
              </p>

              <p className="text-sm text-slate-400 mt-1">
                Try another search term.
              </p>

            </div>

          )}

        </div>

      </div>

      {/* ADD PATIENT MODAL */}
      {showForm && (
        <PatientForm
          onClose={() => setShowForm(false)}
          onSave={handleAddPatient}
        />
      )}

      {/* PATIENT DETAIL MODAL */}
      {selectedPatient && (
        <PatientDetails
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
        />
      )}

    </main>
  );
}

function Stat({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm">

      <div className="w-11 h-11 rounded-xl bg-cyan-50 text-cyan-500 flex items-center justify-center">
        {icon}
      </div>

      <p className="text-sm text-slate-400 mt-4">
        {title}
      </p>

      <p className="text-2xl font-bold text-slate-900 mt-1">
        {value}
      </p>

    </div>
  );
}

function PriorityBadge({
  priority,
}: {
  priority: string;
}) {
  const styles: Record<string, string> = {
    Emergency:
      "bg-red-100 text-red-700 border-red-200",
    Urgent:
      "bg-orange-100 text-orange-700 border-orange-200",
    Normal:
      "bg-green-100 text-green-700 border-green-200",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full border text-xs font-semibold ${
        styles[priority] || styles.Normal
      }`}
    >
      {priority}
    </span>
  );
}

function PatientDetails({
  patient,
  onClose,
}: {
  patient: Patient;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">

      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">

        <div className="px-7 py-5 border-b flex items-center justify-between">

          <div>
            <p className="text-xs font-semibold text-cyan-600 uppercase tracking-wider">
              Patient Profile
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {patient.name}
            </h2>

            <p className="text-sm text-slate-400">
              {patient.id}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100"
          >
            <X size={20} />
          </button>

        </div>

        <div className="p-7 grid grid-cols-2 gap-5">

          <Info label="Age / Gender">
            {patient.age} years / {patient.gender}
          </Info>

          <Info label="Blood Group">
            {patient.blood}
          </Info>

          <Info label="Medical Problem">
            {patient.problem}
          </Info>

          <Info label="Doctor">
            {patient.doctor}
          </Info>

          <Info label="Room / Bed">
            {patient.room || "Not assigned"}
          </Info>

          <Info label="Priority">
            {patient.priority}
          </Info>

          <Info label="Phone">
            {patient.phone}
          </Info>

          <Info label="Insurance">
            {patient.insurance || "Not provided"}
          </Info>

          <Info label="Medication">
            {patient.medication || "None"}
          </Info>

          <Info label="Test Results">
            {patient.testResult || "No results"}
          </Info>

        </div>

        <div className="px-7 pb-7">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800"
          >
            Close Profile
          </button>
        </div>

      </div>

    </div>
  );
}

function Info({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-slate-50 rounded-xl p-4">

      <p className="text-xs text-slate-400 mb-1">
        {label}
      </p>

      <p className="font-semibold text-slate-800">
        {children}
      </p>

    </div>
  );
}