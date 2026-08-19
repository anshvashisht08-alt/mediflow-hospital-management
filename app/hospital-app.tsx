"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, AlertCircle, Bed, CalendarDays, CheckCircle2, ChevronRight,
  ClipboardList, CreditCard, Edit3, Eye, FileDown, HeartPulse, LayoutDashboard,
  Mail, MapPin, Menu, Moon, MoreHorizontal, Phone, Plus, Printer, Search,
  Settings, Sparkles, Stethoscope, Trash2, UserRound, Users, X, LogOut
} from "lucide-react";



type PatientStatus = "Active" | "Inactive";
type DoctorStatus = "Available" | "On Leave" | "Busy";
type AppointmentStatus = "Confirmed" | "Pending" | "Completed" | "Cancelled";
type BillStatus = "Paid" | "Pending";
type BedType = "General" | "Private" | "ICU";
type BedStatus = "Available" | "Occupied";
type View = "dashboard" | "patients" | "doctors" | "appointments" | "rooms" | "records" | "billing";

type Patient = {
  id:string; name:string; age:string; gender:string; phone:string; email:string;
  address:string; bloodGroup:string; emergencyContact:string; status:PatientStatus;
};
type Doctor = {
  id:string; name:string; specialty:string; phone:string; email:string;
  experience:string; status:DoctorStatus;
};
type Appointment = {
  id:string; patientId:string; doctorId:string; date:string; time:string;
  department:string; reason:string; status:AppointmentStatus;
};
type MedicalRecord = {
  id:string; patientId:string; doctorId:string; date:string;
  diagnosis:string; treatment:string; notes:string;
};
type Bill = {
  id:string; patientId:string; date:string; description:string;
  amount:number; status:BillStatus;
};
type BedItem = {
  id:string; room:string; bed:string; type:BedType; status:BedStatus; patientId?:string;
};

const HOSPITAL_IMAGE = "/hospital.jpg";
const STORAGE_KEY = "mediflow-hospital-v2";


//    DATA STRUCTURES
//    STACK: navigation history (last visited page comes out first)
//    QUEUE: toast/notification messages (first message comes out first)

class Stack<T>{
  private items:T[]=[];
  push(item:T){this.items.push(item)}
  pop(){return this.items.pop()}
  peek(){return this.items[this.items.length-1]}
  get size(){return this.items.length}
}
class Queue<T>{
  private items:T[]=[];
  enqueue(item:T){this.items.push(item)}
  dequeue(){return this.items.shift()}
  get size(){return this.items.length}
}

const defaultPatients:Patient[] = [
  {id:"P-1001",name:"Rahul Sharma",age:"28",gender:"Male",phone:"9876543210",email:"rahul@example.com",address:"Delhi",bloodGroup:"B+",emergencyContact:"9876500000",status:"Active"},
  {id:"P-1002",name:"Priya Singh",age:"34",gender:"Female",phone:"9876543211",email:"priya@example.com",address:"Noida",bloodGroup:"O+",emergencyContact:"9876500001",status:"Active"},
  {id:"P-1003",name:"Arjun Kumar",age:"42",gender:"Male",phone:"9876543212",email:"arjun@example.com",address:"Gurgaon",bloodGroup:"A+",emergencyContact:"9876500002",status:"Active"},
];
const defaultDoctors:Doctor[] = [
  {id:"D-101",name:"Dr. Amit Verma",specialty:"Cardiology",phone:"9811111111",email:"amit@mediflow.com",experience:"12 years",status:"Available"},
  {id:"D-102",name:"Dr. Neha Kapoor",specialty:"Neurology",phone:"9822222222",email:"neha@mediflow.com",experience:"9 years",status:"Available"},
  {id:"D-103",name:"Dr. Raj Mehta",specialty:"Orthopedics",phone:"9833333333",email:"raj@mediflow.com",experience:"15 years",status:"Busy"},
];
const defaultBeds:BedItem[] = [
  {id:"B-001",room:"101",bed:"A",type:"General",status:"Available"},
  {id:"B-002",room:"101",bed:"B",type:"General",status:"Occupied",patientId:"P-1001"},
  {id:"B-003",room:"102",bed:"A",type:"Private",status:"Available"},
  {id:"B-004",room:"102",bed:"B",type:"Private",status:"Available"},
  {id:"B-005",room:"201",bed:"A",type:"ICU",status:"Occupied",patientId:"P-1002"},
  {id:"B-006",room:"201",bed:"B",type:"ICU",status:"Available"},
];
const defaultAppointments:Appointment[] = [
  {id:"A-001",patientId:"P-1001",doctorId:"D-101",date:"2026-08-20",time:"10:30",department:"Cardiology",reason:"Regular checkup",status:"Confirmed"},
  {id:"A-002",patientId:"P-1002",doctorId:"D-102",date:"2026-08-20",time:"11:15",department:"Neurology",reason:"Headache",status:"Pending"},
];
const defaultRecords:MedicalRecord[] = [
  {id:"MR-001",patientId:"P-1001",doctorId:"D-101",date:"2026-08-18",diagnosis:"Hypertension",treatment:"Regular medication",notes:"Follow-up after 2 weeks."},
];
const defaultBills:Bill[] = [
  {id:"INV-001",patientId:"P-1001",date:"2026-08-18",description:"Consultation",amount:1200,status:"Paid"},
];

export default function HospitalApp(){
  const [splash,setSplash]=useState(true);
  const [view,setView]=useState<View>("dashboard");
  const [mobileNav,setMobileNav]=useState(false);
  const [search,setSearch]=useState("");
  const [patients,setPatients]=useState(defaultPatients);
  const [doctors,setDoctors]=useState(defaultDoctors);
  const [appointments,setAppointments]=useState(defaultAppointments);
  const [records,setRecords]=useState(defaultRecords);
  const [bills,setBills]=useState(defaultBills);
  const [beds,setBeds]=useState(defaultBeds);
  const [modal,setModal]=useState<string|null>(null);
  const [editingId,setEditingId]=useState<string|null>(null);
  const [selectedPatient,setSelectedPatient]=useState<Patient|null>(null);
  const [toast,setToast]=useState("");
  const [dark,setDark]=useState(false);
  const [clickSparkles,setClickSparkles]=useState<{id:number;x:number;y:number}[]>([]);
  // STACK: keeps the user's page navigation history.
  const navigationStack=React.useRef(new Stack<View>());
  // QUEUE: keeps toast messages in FIFO order.
  const notificationQueue=React.useRef(new Queue<string>());
  const processingQueue=React.useRef(false);

  useEffect(()=>{ const t=setTimeout(()=>setSplash(false),2200); return()=>clearTimeout(t); },[]);
  useEffect(()=>{
    try{
      const raw=localStorage.getItem(STORAGE_KEY);
      if(raw){
        const d=JSON.parse(raw);
        setPatients(d.patients??defaultPatients); setDoctors(d.doctors??defaultDoctors);
        setAppointments(d.appointments??defaultAppointments); setRecords(d.records??defaultRecords);
        setBills(d.bills??defaultBills); setBeds(d.beds??defaultBeds);
      }
    }catch{}
  },[]);
  useEffect(()=>{
    if(splash)return;
    localStorage.setItem(STORAGE_KEY,JSON.stringify({patients,doctors,appointments,records,bills,beds}));
  },[patients,doctors,appointments,records,bills,beds,splash]);
  useEffect(()=>{
    if(!toast)return;
    const t=setTimeout(()=>setToast(""),2600); return()=>clearTimeout(t);
  },[toast]);

  // QUEUE: add notifications and show them one-by-one in FIFO order.
  const notify=(msg:string)=>{
    notificationQueue.current.enqueue(msg);
    if(processingQueue.current)return;
    processingQueue.current=true;
    const showNext=()=>{
      const next=notificationQueue.current.dequeue();
      if(!next){processingQueue.current=false;return;}
      setToast(next);
      setTimeout(showNext,2700);
    };
    showNext();
  };
  useEffect(()=>{
    const handler=(e:MouseEvent)=>{
      const id=Date.now()+Math.random();
      setClickSparkles(x=>[...x,{id,x:e.clientX,y:e.clientY}].slice(-12));
      setTimeout(()=>setClickSparkles(x=>x.filter(s=>s.id!==id)),650);
    };
    document.addEventListener("click",handler);
    return()=>document.removeEventListener("click",handler);
  },[]);
  // STACK: every page change is pushed onto the navigation stack.
  const go=(v:View)=>{
    if(view!==v)navigationStack.current.push(view);
    setView(v);setSearch("");setMobileNav(false);
  };
  const openNew=(type:string)=>{setEditingId(null);setModal(type);};
  const openEdit=(type:string,id:string)=>{setEditingId(id);setModal(type);};
  const nextId=(prefix:string,items:{id:string}[])=>`${prefix}-${String(items.length+1).padStart(3,"0")}`;

  const remove=(type:string,id:string)=>{
    if(!window.confirm("Delete this record? This action cannot be undone."))return;
    if(type==="patient")setPatients(x=>x.filter(i=>i.id!==id));
    if(type==="doctor")setDoctors(x=>x.filter(i=>i.id!==id));
    if(type==="appointment")setAppointments(x=>x.filter(i=>i.id!==id));
    if(type==="record")setRecords(x=>x.filter(i=>i.id!==id));
    if(type==="bill")setBills(x=>x.filter(i=>i.id!==id));
    notify("Record deleted successfully");
  };

  const savePatient=(data:Omit<Patient,"id"|"status">)=>{
    if(editingId)setPatients(x=>x.map(p=>p.id===editingId?{...p,...data}:p));
    else setPatients(x=>[...x,{...data,id:nextId("P",x),status:"Active"}]);
    setModal(null);notify(editingId?"Patient updated":"Patient registered");
  };
  const saveDoctor=(data:Omit<Doctor,"id"|"status">)=>{
    if(editingId)setDoctors(x=>x.map(d=>d.id===editingId?{...d,...data}:d));
    else setDoctors(x=>[...x,{...data,id:nextId("D",x),status:"Available"}]);
    setModal(null);notify(editingId?"Doctor updated":"Doctor added");
  };
  const saveAppointment=(data:Omit<Appointment,"id">)=>{
    if(editingId)setAppointments(x=>x.map(a=>a.id===editingId?{...a,...data}:a));
    else setAppointments(x=>[...x,{...data,id:nextId("A",x)}]);
    setModal(null);notify(editingId?"Appointment updated":"Appointment booked");
  };
  const saveRecord=(data:Omit<MedicalRecord,"id">)=>{
    if(editingId)setRecords(x=>x.map(r=>r.id===editingId?{...r,...data}:r));
    else setRecords(x=>[...x,{...data,id:nextId("MR",x)}]);
    setModal(null);notify(editingId?"Medical record updated":"Medical record created");
  };
  const saveBill=(data:Omit<Bill,"id">)=>{
    if(editingId)setBills(x=>x.map(b=>b.id===editingId?{...b,...data}:b));
    else setBills(x=>[...x,{...data,id:nextId("INV",x)}]);
    setModal(null);notify(editingId?"Invoice updated":"Invoice created");
  };

  const exportData=()=>{
    const blob=new Blob([JSON.stringify({patients,doctors,appointments,records,bills,beds},null,2)],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`mediflow-backup-${Date.now()}.json`;a.click();
    URL.revokeObjectURL(a.href);notify("Backup exported");
  };

  if(splash)return <SplashScreen onStart={()=>setSplash(false)}/>;

  const patientForEdit=patients.find(p=>p.id===editingId);
  const doctorForEdit=doctors.find(d=>d.id===editingId);
  const appointmentForEdit=appointments.find(a=>a.id===editingId);
  const recordForEdit=records.find(r=>r.id===editingId);
  const billForEdit=bills.find(b=>b.id===editingId);

  return <div className={`${dark?"dark":""}`}>
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <SparkleLayer clickSparkles={clickSparkles}/>
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 transform bg-slate-950 p-5 text-white shadow-2xl transition-transform lg:translate-x-0 ${mobileNav?"translate-x-0":"-translate-x-full"}`}>
        <div className="mb-8 flex items-center justify-between">
          <button onClick={()=>go("dashboard")} className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500 shadow-lg shadow-cyan-500/30"><HeartPulse/></div>
            <div className="text-left"><div className="text-xl font-black">MediFlow</div><div className="text-xs text-slate-400">Hospital Management</div></div>
          </button>
          <button onClick={()=>setMobileNav(false)} className="rounded-xl p-2 hover:bg-slate-900 lg:hidden"><X/></button>
        </div>
        <div className="mb-5 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center gap-3"><div className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_14px_#34d399]"/><div><p className="text-sm font-bold">System Online</p><p className="text-xs text-slate-400">All services operational</p></div></div>
        </div>
        <nav className="space-y-1.5">
          {([
            ["dashboard","Dashboard",<LayoutDashboard size={18}/>],
            ["patients","Patients",<Users size={18}/>],
            ["doctors","Doctors",<Stethoscope size={18}/>],
            ["appointments","Appointments",<CalendarDays size={18}/>],
            ["rooms","Rooms & Beds",<Bed size={18}/>],
            ["records","Medical Records",<ClipboardList size={18}/>],
            ["billing","Billing",<CreditCard size={18}/>],
          ] as [View,string,React.ReactNode][]).map(([v,t,icon])=>
            <NavItem key={v} icon={icon} text={t} active={view===v} onClick={()=>go(v)}/>
          )}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 space-y-2">
          <button onClick={()=>setDark(x=>!x)} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-slate-900 hover:text-white"><Moon size={18}/> Appearance</button>
          <button onClick={exportData} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-slate-900 hover:text-white"><FileDown size={18}/> Export Backup</button>
        </div>
      </aside>
      {mobileNav&&<div onClick={()=>setMobileNav(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden"/>}

      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 px-4 py-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90 md:px-8">
          <div className="flex items-center gap-3">
            <button onClick={()=>setMobileNav(true)} className="rounded-xl bg-slate-100 p-2 lg:hidden"><Menu size={20}/></button>
            <div className="relative max-w-xl flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search patients, doctors, appointments..." className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100 dark:border-slate-800 dark:bg-slate-900 dark:focus:bg-slate-900"/>
              {search&&<button onClick={()=>setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 hover:bg-slate-200"><X size={16}/></button>}
            </div>
            <div className="hidden items-center gap-3 md:flex">
              <div className="text-right"><p className="text-sm font-bold">Hospital Admin</p><p className="text-xs text-slate-400">Administrator</p></div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-100 font-bold text-cyan-700">HA</div>
            </div>
          </div>
        </header>

        <div className="p-4 md:p-8">
          {view==="dashboard"&&<Dashboard patients={patients} doctors={doctors} appointments={appointments} beds={beds} bills={bills} onAction={openNew} onGo={go}/>}
          {view==="patients"&&<PatientsPage patients={patients} search={search} onAdd={()=>openNew("patient")} onEdit={(id:string)=>openEdit("patient",id)} onDelete={(id:string)=>remove("patient",id)} onView={(p:Patient)=>{setSelectedPatient(p);setModal("patientDetails")}}/>}
          {view==="doctors"&&<DoctorsPage doctors={doctors} search={search} onAdd={()=>openNew("doctor")} onEdit={(id:string)=>openEdit("doctor",id)} onDelete={(id:string)=>remove("doctor",id)} onStatus={(id:string,status:DoctorStatus)=>setDoctors(x=>x.map(d=>d.id===id?{...d,status}:d))}/>}
          {view==="appointments"&&<AppointmentsPage appointments={appointments} patients={patients} doctors={doctors} search={search} onAdd={()=>openNew("appointment")} onEdit={(id:string)=>openEdit("appointment",id)} onDelete={(id:string)=>remove("appointment",id)} onStatus={(id:string,status:AppointmentStatus)=>setAppointments(x=>x.map(a=>a.id===id?{...a,status}:a))}/>}
          {view==="rooms"&&<RoomsPage beds={beds} patients={patients} onToggle={(id:string)=>setBeds(x=>x.map(b=>b.id===id?{...b,status:b.status==="Available"?"Occupied":"Available",patientId:b.status==="Available"?patients[0]?.id:undefined}:b))}/>}
          {view==="records"&&<RecordsPage records={records} patients={patients} doctors={doctors} search={search} onAdd={()=>openNew("record")} onEdit={(id:string)=>openEdit("record",id)} onDelete={(id:string)=>remove("record",id)}/>}
          {view==="billing"&&<BillingPage bills={bills} patients={patients} search={search} onAdd={()=>openNew("bill")} onEdit={(id:string)=>openEdit("bill",id)} onDelete={(id:string)=>remove("bill",id)} onStatus={(id:string,status:BillStatus)=>setBills(x=>x.map(b=>b.id===id?{...b,status}:b))}/>}
        </div>
      </main>

      {modal==="patient"&&<PatientModal patient={patientForEdit} onClose={()=>setModal(null)} onSave={savePatient}/>}
      {modal==="doctor"&&<DoctorModal doctor={doctorForEdit} onClose={()=>setModal(null)} onSave={saveDoctor}/>}
      {modal==="appointment"&&<AppointmentModal appointment={appointmentForEdit} patients={patients} doctors={doctors} onClose={()=>setModal(null)} onSave={saveAppointment}/>}
      {modal==="record"&&<RecordModal record={recordForEdit} patients={patients} doctors={doctors} onClose={()=>setModal(null)} onSave={saveRecord}/>}
      {modal==="bill"&&<BillModal bill={billForEdit} patients={patients} onClose={()=>setModal(null)} onSave={saveBill}/>}
      {modal==="patientDetails"&&selectedPatient&&<PatientDetailsModal patient={selectedPatient} onClose={()=>setModal(null)} onEdit={()=>{setModal(null);openEdit("patient",selectedPatient.id)}}/>}
      {toast&&<Toast message={toast}/>}
    </div>
  </div>
}

/* =========================================================
   SPLASH / MICRO-INTERACTIONS
========================================================= */

function SplashScreen({onStart}:{onStart:()=>void}){
  return <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white text-slate-900">
    {/* CLEAN SPLASH: no blue overlay; hospital image stays clearly visible. */}
    <div className="absolute inset-0" style={{backgroundImage:`url(${HOSPITAL_IMAGE})`,backgroundPosition:"center",backgroundSize:"cover"}}/>
    <div className="absolute inset-0 bg-white/35"/>
    <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-white/10 to-white/45"/>
    <div className="relative z-10 mx-5 w-full max-w-2xl text-center rounded-[2rem] bg-white/75 p-8 shadow-2xl backdrop-blur-sm md:p-12">
      <div className="mx-auto mb-7 flex h-24 w-24 animate-[pulse_2s_ease-in-out_infinite] items-center justify-center rounded-[30px] bg-white/90 text-cyan-600 shadow-2xl ring-1 ring-cyan-100"><HeartPulse size={48}/></div>
      <p className="mb-3 text-sm font-bold uppercase tracking-[.35em] text-cyan-700">Smart Hospital Platform</p>
      <h1 className="text-5xl font-black tracking-tight text-slate-950 md:text-7xl">MediFlow</h1>
      <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-700 md:text-lg">A modern command center for patients, doctors, appointments, clinical records, beds and billing.</p>
      <button onClick={onStart} className="group mt-9 inline-flex items-center gap-3 rounded-2xl bg-cyan-600 px-7 py-4 font-black text-white shadow-xl transition hover:-translate-y-1 hover:bg-cyan-700 active:scale-95">
        Get Started <ChevronRight className="transition group-hover:translate-x-1"/>
      </button>
      <div className="mt-8 flex items-center justify-center gap-2 text-xs font-semibold text-slate-600"><span className="h-2 w-2 rounded-full bg-emerald-500"/> Secure local demo mode • Ready to manage</div>
    </div>
  </div>
}
function SparkleLayer({clickSparkles}:{clickSparkles:{id:number;x:number;y:number}[]}){
  return <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
    <div className="sparkle sparkle-a">✦</div><div className="sparkle sparkle-b">✦</div>
    {clickSparkles.map(s=><span key={s.id} className="click-sparkle" style={{left:s.x,top:s.y}}>✦</span>)}
  </div>
}
function Toast({message}:{message:string}){return <div className="fixed bottom-5 right-5 z-[90] flex max-w-sm items-center gap-3 rounded-2xl bg-slate-950 px-5 py-4 text-sm font-semibold text-white shadow-2xl animate-[toastIn_.25s_ease-out]"><CheckCircle2 className="text-emerald-400" size={19}/>{message}</div>}

/* =========================================================
   DASHBOARD
========================================================= */

function Dashboard({patients,doctors,appointments,beds,bills,onAction,onGo}:{patients:Patient[];doctors:Doctor[];appointments:Appointment[];beds:BedItem[];bills:Bill[];onAction:(x:string)=>void;onGo:(x:View)=>void}){
  const today=new Date().toISOString().slice(0,10);
  const todayApps=appointments.filter(a=>a.date===today);
  const available=beds.filter(b=>b.status==="Available").length;
  const occupied=beds.length-available;
  return <>
    <PageHeader title="Good evening, Admin 👋" subtitle="Here's what's happening across your hospital today."/>
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={<Users/>} title="Total Patients" value={String(patients.length)} note="+ Live database"/>
      <StatCard icon={<Stethoscope/>} title="Medical Staff" value={String(doctors.length)} note={`${doctors.filter(d=>d.status==="Available").length} available`}/>
      <StatCard icon={<CalendarDays/>} title="Appointments" value={String(appointments.length)} note={`${todayApps.length} today`}/>
      <StatCard icon={<Bed/>} title="Bed Occupancy" value={`${occupied}/${beds.length}`} note={`${available} available`}/>
    </div>
    <div className="grid gap-6 xl:grid-cols-[1.5fr_.8fr]">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between"><div><h3 className="text-xl font-black">Hospital overview</h3><p className="mt-1 text-sm text-slate-400">Live operational snapshot</p></div><div className="rounded-2xl bg-cyan-50 p-3 text-cyan-600"><Activity/></div></div>
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <MiniInfo title="Active Patients" value={String(patients.filter(p=>p.status==="Active").length)}/>
          <MiniInfo title="Available Doctors" value={String(doctors.filter(d=>d.status==="Available").length)}/>
          <MiniInfo title="Pending Bills" value={`₹${bills.filter(b=>b.status==="Pending").reduce((sum,b)=>sum+b.amount,0).toLocaleString()}`}/>
        </div>
        <div className="mt-7 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 p-5 text-white">
          <div className="flex items-center gap-3"><Sparkles/><div><p className="font-black">Everything is ready</p><p className="text-sm text-cyan-50">Register patients, schedule care and keep clinical data organized from one place.</p></div></div>
        </div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between"><div><h3 className="text-xl font-black">Quick actions</h3><p className="mt-1 text-sm text-slate-400">Common front-desk tasks</p></div><MoreHorizontal className="text-slate-400"/></div>
        <div className="mt-6 grid gap-3">
          <QuickButton icon={<UserRound/>} text="Register Patient" onClick={()=>onAction("patient")}/>
          <QuickButton icon={<CalendarDays/>} text="Book Appointment" onClick={()=>onAction("appointment")}/>
          <QuickButton icon={<Stethoscope/>} text="Add Doctor" onClick={()=>onAction("doctor")}/>
          <QuickButton icon={<ClipboardList/>} text="Create Medical Record" onClick={()=>onAction("record")}/>
          <button onClick={()=>onGo("rooms")} className="mt-1 flex items-center justify-between rounded-2xl border border-slate-200 p-4 text-left font-bold hover:border-cyan-300 hover:bg-cyan-50"><span className="flex items-center gap-3"><Bed size={19}/>Manage Rooms & Beds</span><ChevronRight size={18}/></button>
        </div>
      </div>
    </div>
  </>
}


//    PAGES


function PatientsPage({patients,search,onAdd,onEdit,onDelete,onView}:{patients:Patient[];search:string;onAdd:()=>void;onEdit:(id:string)=>void;onDelete:(id:string)=>void;onView:(p:Patient)=>void}){
  const rows=patients.filter(p=>`${p.id} ${p.name} ${p.phone} ${p.email} ${p.bloodGroup}`.toLowerCase().includes(search.toLowerCase()));
  return <PageShell title="Patients" subtitle="Register, search and manage patient information." action={<PrimaryButton onClick={onAdd}><Plus size={18}/> Register Patient</PrimaryButton>} searchHint={`${rows.length} patient${rows.length===1?"":"s"} found`}>
    <div className="overflow-x-auto"><table className="w-full min-w-[920px]"><thead><tr><Th>ID</Th><Th>Patient</Th><Th>Contact</Th><Th>Age / Gender</Th><Th>Blood</Th><Th>Status</Th><Th>Actions</Th></tr></thead><tbody>{rows.map(p=><tr key={p.id} className="table-row"><Td><b className="text-cyan-700">{hi(p.id,search)}</b></Td><Td><div className="flex items-center gap-3"><Avatar name={p.name}/><div><b>{hi(p.name,search)}</b><p className="text-xs text-slate-400">{p.email||"No email"}</p></div></div></Td><Td><p>{hi(p.phone,search)}</p><p className="text-xs text-slate-400">{p.address||"No address"}</p></Td><Td>{p.age} yrs • {p.gender}</Td><Td><span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">{p.bloodGroup}</span></Td><Td><StatusBadge status={p.status}/></Td><Td><ActionButtons onView={()=>onView(p)} onEdit={()=>onEdit(p.id)} onDelete={()=>onDelete(p.id)}/></Td></tr>)}</tbody></table></div>{!rows.length&&<EmptyState text="No patients match your search."/>}
  </PageShell>
}
function DoctorsPage({doctors,search,onAdd,onEdit,onDelete,onStatus}:{doctors:Doctor[];search:string;onAdd:()=>void;onEdit:(id:string)=>void;onDelete:(id:string)=>void;onStatus:(id:string,s:DoctorStatus)=>void}){
  const rows=doctors.filter(d=>`${d.id} ${d.name} ${d.specialty} ${d.phone}`.toLowerCase().includes(search.toLowerCase()));
  return <PageShell title="Doctors & Specialists" subtitle="Manage medical staff, availability and specialties." action={<PrimaryButton onClick={onAdd}><Plus size={18}/> Add Doctor</PrimaryButton>} searchHint={`${rows.length} doctors`}>
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{rows.map(d=><div key={d.id} className="card group"><div className="flex justify-between"><Avatar name={d.name} doctor/><StatusBadge status={d.status}/></div><h3 className="mt-5 text-lg font-black">{hi(d.name,search)}</h3><p className="font-semibold text-cyan-600">{hi(d.specialty,search)}</p><div className="mt-4 space-y-2 text-sm text-slate-500"><p>Experience: <b>{d.experience||"Not specified"}</b></p><p>{hi(d.phone,search)}</p><p>{d.email||"No email"}</p></div><div className="mt-5 grid grid-cols-[1fr_auto_auto] gap-2"><select value={d.status} onChange={e=>onStatus(d.id,e.target.value as DoctorStatus)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"><option>Available</option><option>Busy</option><option>On Leave</option></select><button onClick={()=>onEdit(d.id)} className="icon-btn"><Edit3 size={17}/></button><button onClick={()=>onDelete(d.id)} className="icon-btn text-red-500"><Trash2 size={17}/></button></div></div>)}</div>{!rows.length&&<EmptyState text="No doctors match your search."/>}</PageShell>
}
function AppointmentsPage({appointments,patients,doctors,search,onAdd,onEdit,onDelete,onStatus}:{appointments:Appointment[];patients:Patient[];doctors:Doctor[];search:string;onAdd:()=>void;onEdit:(id:string)=>void;onDelete:(id:string)=>void;onStatus:(id:string,s:AppointmentStatus)=>void}){
  const rows=appointments.filter(a=>{const p=patients.find(x=>x.id===a.patientId),d=doctors.find(x=>x.id===a.doctorId);return `${p?.name} ${d?.name} ${a.department} ${a.date} ${a.reason}`.toLowerCase().includes(search.toLowerCase())});
  return <PageShell title="Appointments" subtitle="Schedule visits and manage the patient care calendar." action={<PrimaryButton onClick={onAdd}><Plus size={18}/> Book Appointment</PrimaryButton>} searchHint={`${rows.length} appointments`}>
    <div className="overflow-x-auto"><table className="w-full min-w-[900px]"><thead><tr><Th>Patient</Th><Th>Doctor</Th><Th>Date & Time</Th><Th>Department</Th><Th>Status</Th><Th>Actions</Th></tr></thead><tbody>{rows.map(a=>{const p=patients.find(x=>x.id===a.patientId),d=doctors.find(x=>x.id===a.doctorId);return <tr key={a.id} className="table-row"><Td><b>{hi(p?.name||"Unknown",search)}</b><p className="text-xs text-slate-400">{a.id}</p></Td><Td>{d?.name||"Unknown"}</Td><Td><b>{a.date}</b><p className="text-xs text-slate-400">{a.time}</p></Td><Td>{a.department||"General"}<p className="text-xs text-slate-400">{a.reason}</p></Td><Td><select value={a.status} onChange={e=>onStatus(a.id,e.target.value as AppointmentStatus)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"><option>Confirmed</option><option>Pending</option><option>Completed</option><option>Cancelled</option></select></Td><Td><ActionButtons onEdit={()=>onEdit(a.id)} onDelete={()=>onDelete(a.id)}/></Td></tr>})}</tbody></table></div>{!rows.length&&<EmptyState text="No appointments found."/>}</PageShell>
}
function RoomsPage({beds,patients,onToggle}:{beds:BedItem[];patients:Patient[];onToggle:(id:string)=>void}){
  return <PageShell title="Rooms & Beds" subtitle="Real-time bed availability and occupancy management."><div className="mb-6 grid gap-4 sm:grid-cols-3"><MiniInfo title="Total Beds" value={String(beds.length)}/><MiniInfo title="Available" value={String(beds.filter(b=>b.status==="Available").length)}/><MiniInfo title="Occupied" value={String(beds.filter(b=>b.status==="Occupied").length)}/></div><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{beds.map(b=>{const p=patients.find(x=>x.id===b.patientId);return <div key={b.id} className="card"><div className="flex justify-between"><div><p className="text-xs uppercase tracking-wider text-slate-400">Room {b.room}</p><h3 className="text-2xl font-black">Bed {b.bed}</h3></div><Bed className="text-cyan-500"/></div><div className="mt-5 flex items-center justify-between"><span className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold">{b.type}</span><StatusBadge status={b.status}/></div>{p?<div className="mt-4 rounded-2xl bg-rose-50 p-4"><p className="text-xs font-semibold text-rose-500">Occupied by</p><p className="font-black text-rose-700">{p.name}</p></div>:<div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">Bed ready for admission</div>}<button onClick={()=>onToggle(b.id)} className={`mt-4 w-full rounded-2xl px-4 py-3 font-bold transition ${b.status==="Available"?"bg-slate-950 text-white hover:bg-slate-800":"bg-slate-100 hover:bg-slate-200"}`}>{b.status==="Available"?"Mark Occupied":"Mark Available"}</button></div>})}</div></PageShell>
}
function RecordsPage({records,patients,doctors,search,onAdd,onEdit,onDelete}:{records:MedicalRecord[];patients:Patient[];doctors:Doctor[];search:string;onAdd:()=>void;onEdit:(id:string)=>void;onDelete:(id:string)=>void}){
  const rows=records.filter(r=>{const p=patients.find(x=>x.id===r.patientId);return `${p?.name} ${r.diagnosis} ${r.treatment} ${r.notes}`.toLowerCase().includes(search.toLowerCase())});
  return <PageShell title="Medical Records" subtitle="Clinical history, diagnosis, treatment and notes." action={<PrimaryButton onClick={onAdd}><Plus size={18}/> Create Record</PrimaryButton>} searchHint={`${rows.length} records`}>
    <div className="grid gap-4">{rows.map(r=>{const p=patients.find(x=>x.id===r.patientId),d=doctors.find(x=>x.id===r.doctorId);return <div key={r.id} className="card"><div className="flex flex-col justify-between gap-4 md:flex-row"><div><p className="text-xs text-slate-400">{r.id} • {r.date}</p><h3 className="mt-1 text-xl font-black">{hi(p?.name||"Unknown",search)}</h3><p className="text-sm font-semibold text-cyan-600">{d?.name||"Unknown doctor"}</p></div><ActionButtons onEdit={()=>onEdit(r.id)} onDelete={()=>onDelete(r.id)}/></div><div className="mt-5 grid gap-3 md:grid-cols-3"><InfoBox label="Diagnosis" value={r.diagnosis}/><InfoBox label="Treatment" value={r.treatment}/><InfoBox label="Clinical Notes" value={r.notes}/></div></div>})}</div>{!rows.length&&<EmptyState text="No medical records found."/>}</PageShell>
}
function BillingPage({bills,patients,search,onAdd,onEdit,onDelete,onStatus}:{bills:Bill[];patients:Patient[];search:string;onAdd:()=>void;onEdit:(id:string)=>void;onDelete:(id:string)=>void;onStatus:(id:string,s:BillStatus)=>void}){
  const rows=bills.filter(b=>{const p=patients.find(x=>x.id===b.patientId);return `${p?.name} ${b.description} ${b.id}`.toLowerCase().includes(search.toLowerCase())});
  const total=bills.reduce((s,b)=>s+b.amount,0),paid=bills.filter(b=>b.status==="Paid").reduce((s,b)=>s+b.amount,0);
  return <PageShell title="Billing & Payments" subtitle="Invoices, charges and payment tracking." action={<PrimaryButton onClick={onAdd}><Plus size={18}/> Create Invoice</PrimaryButton>} searchHint={`${rows.length} invoices`}>
    <div className="mb-6 grid gap-4 sm:grid-cols-3"><MiniInfo title="Total Billing" value={`₹${total.toLocaleString()}`}/><MiniInfo title="Paid" value={`₹${paid.toLocaleString()}`}/><MiniInfo title="Outstanding" value={`₹${(total-paid).toLocaleString()}`}/></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[850px]"><thead><tr><Th>Invoice</Th><Th>Patient</Th><Th>Description</Th><Th>Date</Th><Th>Amount</Th><Th>Status</Th><Th>Actions</Th></tr></thead><tbody>{rows.map(b=>{const p=patients.find(x=>x.id===b.patientId);return <tr key={b.id} className="table-row"><Td><b className="text-cyan-700">{b.id}</b></Td><Td>{hi(p?.name||"Unknown",search)}</Td><Td>{b.description}</Td><Td>{b.date}</Td><Td><b>₹{b.amount.toLocaleString()}</b></Td><Td><select value={b.status} onChange={e=>onStatus(b.id,e.target.value as BillStatus)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"><option>Paid</option><option>Pending</option></select></Td><Td><ActionButtons onEdit={()=>onEdit(b.id)} onDelete={()=>onDelete(b.id)} onView={()=>window.print()}/></Td></tr>})}</tbody></table></div>{!rows.length&&<EmptyState text="No invoices found."/>}</PageShell>
}

//    COMMON UI


function PageShell({title,subtitle,action,searchHint,children}:{title:string;subtitle:string;action?:React.ReactNode;searchHint?:string;children:React.ReactNode}){
  return <section><PageHeader title={title} subtitle={subtitle} action={action}/>{searchHint&&<div className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-400"><span className="h-2 w-2 rounded-full bg-cyan-400"/>{searchHint}</div>}<div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">{children}</div></section>
}
function PageHeader({title,subtitle,action}:{title:string;subtitle:string;action?:React.ReactNode}){return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="text-3xl font-black tracking-tight md:text-4xl">{title}</h1><p className="mt-1 text-sm text-slate-500 md:text-base">{subtitle}</p></div>{action}</div>}
function NavItem({icon,text,active,onClick}:{icon:React.ReactNode;text:string;active:boolean;onClick:()=>void}){return <button onClick={onClick} className={`nav-item ${active?"nav-active":"text-slate-400 hover:bg-slate-900 hover:text-white"}`}>{icon}<span>{text}</span>{active&&<ChevronRight size={15} className="ml-auto opacity-70"/>}</button>}
function PrimaryButton({children,onClick}:{children:React.ReactNode;onClick:()=>void}){return <button onClick={onClick} className="group flex items-center justify-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 font-black text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-600 active:scale-95">{children}</button>}
function QuickButton({icon,text,onClick}:{icon:React.ReactNode;text:string;onClick:()=>void}){return <button onClick={onClick} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left font-bold transition hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-50">{icon}<span>{text}</span><ChevronRight size={17} className="ml-auto text-slate-300"/></button>}
function StatCard({icon,title,value,note}:{icon:React.ReactNode;title:string;value:string;note:string}){return <div className="card transition hover:-translate-y-1"><div className="flex items-start justify-between"><div className="rounded-2xl bg-cyan-50 p-3 text-cyan-600">{icon}</div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600">LIVE</span></div><p className="mt-5 text-sm text-slate-400">{title}</p><p className="mt-1 text-3xl font-black">{value}</p><p className="mt-1 text-xs font-semibold text-slate-400">{note}</p></div>}
function MiniInfo({title,value}:{title:string;value:string}){return <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950"><p className="text-xs font-semibold text-slate-400">{title}</p><p className="mt-1 text-2xl font-black">{value}</p></div>}
function Avatar({name,doctor=false}:{name:string;doctor?:boolean}){return <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${doctor?"bg-violet-100 text-violet-700":"bg-cyan-100 text-cyan-700"} font-black`}>{doctor?<Stethoscope size={20}/>:name.split(" ").map(x=>x[0]).slice(0,2).join("")}</div>}
function StatusBadge({status}:{status:string}){const good=["Active","Available","Confirmed","Completed","Paid"].includes(status);const bad=["Cancelled","Inactive"].includes(status);return <span className={`rounded-full px-3 py-1 text-xs font-black ${good?"bg-emerald-100 text-emerald-700":bad?"bg-rose-100 text-rose-700":"bg-amber-100 text-amber-700"}`}>{status}</span>}
function ActionButtons({onView,onEdit,onDelete}:{onView?:()=>void;onEdit?:()=>void;onDelete?:()=>void}){return <div className="flex gap-1.5">{onView&&<button onClick={onView} title="View" className="icon-btn text-cyan-600"><Eye size={16}/></button>}{onEdit&&<button onClick={onEdit} title="Edit" className="icon-btn"><Edit3 size={16}/></button>}{onDelete&&<button onClick={onDelete} title="Delete" className="icon-btn text-rose-500"><Trash2 size={16}/></button>}</div>}
function Th({children}:{children:React.ReactNode}){return <th className="bg-slate-50 px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400 dark:bg-slate-950">{children}</th>}
function Td({children}:{children:React.ReactNode}){return <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{children}</td>}
function EmptyState({text}:{text:string}){return <div className="p-14 text-center text-slate-400"><AlertCircle className="mx-auto mb-3" size={30}/><p className="font-semibold">{text}</p></div>}
function InfoBox({label,value}:{label:string;value:string}){return <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950"><p className="text-xs font-semibold text-slate-400">{label}</p><p className="mt-1 font-bold">{value||"—"}</p></div>}
function hi(text:string,query:string){if(!query)return text;const parts=text.split(new RegExp(`(${escapeRegex(query)})`,"ig"));return <>{parts.map((p,i)=>p.toLowerCase()===query.toLowerCase()?<mark key={i} className="rounded bg-yellow-200 px-0.5 text-slate-950">{p}</mark>:<React.Fragment key={i}>{p}</React.Fragment>)}</>}
function escapeRegex(v:string){return v.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}

//    MODALS / FORMS


function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:React.ReactNode}){return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm md:p-6"><div className="modal-enter max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl dark:bg-slate-900"><div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 p-5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95"><div><h2 className="text-xl font-black">{title}</h2><p className="text-xs text-slate-400">Fill the details carefully before saving.</p></div><button onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100"><X/></button></div><div className="p-5 md:p-7">{children}</div></div></div>}
function FormActions({onClose,onSave,text}:{onClose:()=>void;onSave:()=>void;text:string}){return <div className="mt-7 flex justify-end gap-3 border-t pt-5"><button onClick={onClose} className="rounded-2xl bg-slate-100 px-5 py-3 font-bold hover:bg-slate-200">Cancel</button><PrimaryButton onClick={onSave}><CheckCircle2 size={17}/>{text}</PrimaryButton></div>}
function Input({label,value,onChange,type="text",required=false,placeholder=""}:{label:string;value:string;onChange:(v:string)=>void;type?:string;required?:boolean;placeholder?:string}){return <label className="block"><span className="mb-1.5 block text-sm font-bold">{label}{required&&<span className="text-rose-500"> *</span>}</span><input required={required} type={type} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 dark:border-slate-700 dark:bg-slate-950"/></label>}
function TextArea({label,value,onChange}:{label:string;value:string;onChange:(v:string)=>void}){return <label className="block"><span className="mb-1.5 block text-sm font-bold">{label}</span><textarea value={value} onChange={e=>onChange(e.target.value)} rows={4} className="w-full resize-none rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 dark:border-slate-700 dark:bg-slate-950"/></label>}
function Select({label,value,onChange,options,renderOption}:{label:string;value:string;onChange:(v:string)=>void;options:string[];renderOption?:(v:string)=>string}){return <label className="block"><span className="mb-1.5 block text-sm font-bold">{label}</span><select value={value} onChange={e=>onChange(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 dark:border-slate-700 dark:bg-slate-950">{options.map(o=><option key={o} value={o}>{renderOption?renderOption(o):o}</option>)}</select></label>}

function PatientModal({patient,onClose,onSave}:{patient?:Patient;onClose:()=>void;onSave:(d:Omit<Patient,"id"|"status">)=>void}){
  const [f,setF]=useState({name:patient?.name??"",age:patient?.age??"",gender:patient?.gender??"Male",phone:patient?.phone??"",email:patient?.email??"",address:patient?.address??"",bloodGroup:patient?.bloodGroup??"A+",emergencyContact:patient?.emergencyContact??""});
  const save=()=>{if(!f.name.trim()||!f.age.trim()||!f.phone.trim())return alert("Please fill Name, Age and Phone.");onSave(f)};
  return <Modal title={patient?"Edit Patient":"Register New Patient"} onClose={onClose}><div className="grid gap-4 md:grid-cols-2"><Input label="Full Name" value={f.name} onChange={v=>setF({...f,name:v})} required/><Input label="Age" value={f.age} onChange={v=>setF({...f,age:v})} type="number" required/><Select label="Gender" value={f.gender} onChange={v=>setF({...f,gender:v})} options={["Male","Female","Other"]}/><Select label="Blood Group" value={f.bloodGroup} onChange={v=>setF({...f,bloodGroup:v})} options={["A+","A-","B+","B-","AB+","AB-","O+","O-"]}/><Input label="Phone" value={f.phone} onChange={v=>setF({...f,phone:v})} required/><Input label="Email" value={f.email} onChange={v=>setF({...f,email:v})} type="email"/><Input label="Emergency Contact" value={f.emergencyContact} onChange={v=>setF({...f,emergencyContact:v})}/><Input label="Address" value={f.address} onChange={v=>setF({...f,address:v})}/></div><FormActions onClose={onClose} onSave={save} text={patient?"Save Changes":"Register Patient"}/></Modal>
}
function DoctorModal({doctor,onClose,onSave}:{doctor?:Doctor;onClose:()=>void;onSave:(d:Omit<Doctor,"id"|"status">)=>void}){
  const [f,setF]=useState({name:doctor?.name??"",specialty:doctor?.specialty??"",phone:doctor?.phone??"",email:doctor?.email??"",experience:doctor?.experience??""});
  const save=()=>{if(!f.name.trim()||!f.specialty.trim())return alert("Please enter doctor name and specialization.");onSave(f)};
  return <Modal title={doctor?"Edit Doctor":"Add Doctor"} onClose={onClose}><div className="grid gap-4 md:grid-cols-2"><Input label="Doctor Name" value={f.name} onChange={v=>setF({...f,name:v})} required/><Input label="Specialization" value={f.specialty} onChange={v=>setF({...f,specialty:v})} required/><Input label="Phone" value={f.phone} onChange={v=>setF({...f,phone:v})}/><Input label="Email" value={f.email} onChange={v=>setF({...f,email:v})} type="email"/><Input label="Experience" value={f.experience} onChange={v=>setF({...f,experience:v})} placeholder="e.g. 8 years"/></div><FormActions onClose={onClose} onSave={()=>onSave(f)} text={doctor?"Save Changes":"Add Doctor"}/></Modal>
}
function AppointmentModal({appointment,patients,doctors,onClose,onSave}:{appointment?:Appointment;patients:Patient[];doctors:Doctor[];onClose:()=>void;onSave:(d:Omit<Appointment,"id">)=>void}){
  const [f,setF]=useState({patientId:appointment?.patientId??patients[0]?.id??"",doctorId:appointment?.doctorId??doctors[0]?.id??"",date:appointment?.date??new Date().toISOString().slice(0,10),time:appointment?.time??"10:00",department:appointment?.department??"",reason:appointment?.reason??"",status:appointment?.status??"Confirmed" as AppointmentStatus});
  return <Modal title={appointment?"Edit Appointment":"Book Appointment"} onClose={onClose}><div className="grid gap-4 md:grid-cols-2"><Select label="Patient" value={f.patientId} onChange={v=>setF({...f,patientId:v})} options={patients.map(p=>p.id)} renderOption={id=>patients.find(p=>p.id===id)?.name||id}/><Select label="Doctor" value={f.doctorId} onChange={v=>setF({...f,doctorId:v})} options={doctors.map(d=>d.id)} renderOption={id=>doctors.find(d=>d.id===id)?.name||id}/><Input label="Date" value={f.date} onChange={v=>setF({...f,date:v})} type="date" required/><Input label="Time" value={f.time} onChange={v=>setF({...f,time:v})} type="time" required/><Input label="Department" value={f.department} onChange={v=>setF({...f,department:v})} placeholder="Cardiology"/><Input label="Reason / Complaint" value={f.reason} onChange={v=>setF({...f,reason:v})}/><Select label="Status" value={f.status} onChange={v=>setF({...f,status:v as AppointmentStatus})} options={["Confirmed","Pending","Completed","Cancelled"]}/></div><FormActions onClose={onClose} onSave={()=>onSave(f)} text={appointment?"Save Changes":"Book Appointment"}/></Modal>
}
function RecordModal({record,patients,doctors,onClose,onSave}:{record?:MedicalRecord;patients:Patient[];doctors:Doctor[];onClose:()=>void;onSave:(d:Omit<MedicalRecord,"id">)=>void}){
  const [f,setF]=useState({patientId:record?.patientId??patients[0]?.id??"",doctorId:record?.doctorId??doctors[0]?.id??"",date:record?.date??new Date().toISOString().slice(0,10),diagnosis:record?.diagnosis??"",treatment:record?.treatment??"",notes:record?.notes??""});
  return <Modal title={record?"Edit Medical Record":"Create Medical Record"} onClose={onClose}><div className="grid gap-4"><div className="grid gap-4 md:grid-cols-2"><Select label="Patient" value={f.patientId} onChange={v=>setF({...f,patientId:v})} options={patients.map(p=>p.id)} renderOption={id=>patients.find(p=>p.id===id)?.name||id}/><Select label="Doctor" value={f.doctorId} onChange={v=>setF({...f,doctorId:v})} options={doctors.map(d=>d.id)} renderOption={id=>doctors.find(d=>d.id===id)?.name||id}/></div><Input label="Date" value={f.date} onChange={v=>setF({...f,date:v})} type="date"/><TextArea label="Diagnosis" value={f.diagnosis} onChange={v=>setF({...f,diagnosis:v})}/><TextArea label="Treatment / Prescription" value={f.treatment} onChange={v=>setF({...f,treatment:v})}/><TextArea label="Clinical Notes" value={f.notes} onChange={v=>setF({...f,notes:v})}/></div><FormActions onClose={onClose} onSave={()=>onSave(f)} text={record?"Save Changes":"Create Record"}/></Modal>
}
function BillModal({bill,patients,onClose,onSave}:{bill?:Bill;patients:Patient[];onClose:()=>void;onSave:(d:Omit<Bill,"id">)=>void}){
  const [f,setF]=useState({patientId:bill?.patientId??patients[0]?.id??"",date:bill?.date??new Date().toISOString().slice(0,10),description:bill?.description??"",amount:String(bill?.amount??""),status:bill?.status??"Pending" as BillStatus});
  const save=()=>{if(!f.description.trim()||Number(f.amount)<=0)return alert("Enter description and a valid amount.");onSave({...f,amount:Number(f.amount),status:f.status})};
  return <Modal title={bill?"Edit Invoice":"Create Invoice"} onClose={onClose}><div className="grid gap-4"><Select label="Patient" value={f.patientId} onChange={v=>setF({...f,patientId:v})} options={patients.map(p=>p.id)} renderOption={id=>patients.find(p=>p.id===id)?.name||id}/><div className="grid gap-4 md:grid-cols-2"><Input label="Date" value={f.date} onChange={v=>setF({...f,date:v})} type="date"/><Input label="Amount (₹)" value={f.amount} onChange={v=>setF({...f,amount:v})} type="number" required/></div><Input label="Description" value={f.description} onChange={v=>setF({...f,description:v})} required/><Select label="Payment Status" value={f.status} onChange={v=>setF({...f,status:v as BillStatus})} options={["Paid","Pending"]}/></div><FormActions onClose={onClose} onSave={save} text={bill?"Save Changes":"Create Invoice"}/></Modal>
}
function PatientDetailsModal({patient,onClose,onEdit}:{patient:Patient;onClose:()=>void;onEdit:()=>void}){
  return <Modal title="Patient Profile" onClose={onClose}><div className="rounded-3xl bg-gradient-to-r from-cyan-500 to-blue-600 p-6 text-white"><div className="flex items-center gap-4"><div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white/20 text-xl font-black">{patient.name.split(" ").map(x=>x[0]).slice(0,2).join("")}</div><div><h2 className="text-2xl font-black">{patient.name}</h2><p className="text-sm text-cyan-50">{patient.id} • {patient.status}</p></div></div></div><div className="mt-5 grid gap-3 md:grid-cols-2"><InfoBox label="Age / Gender" value={`${patient.age} years / ${patient.gender}`}/><InfoBox label="Blood Group" value={patient.bloodGroup}/><InfoBox label="Phone" value={patient.phone}/><InfoBox label="Email" value={patient.email||"Not provided"}/><InfoBox label="Address" value={patient.address||"Not provided"}/><InfoBox label="Emergency Contact" value={patient.emergencyContact||"Not provided"}/></div><div className="mt-6 flex justify-end gap-3"><button onClick={onClose} className="rounded-2xl bg-slate-100 px-5 py-3 font-bold">Close</button><PrimaryButton onClick={onEdit}><Edit3 size={17}/> Edit Patient</PrimaryButton></div></Modal>
}


//    GLOBAL CSS: keeps this page polished without another file


const css = `
@keyframes toastIn{from{opacity:0;transform:translateY(15px) scale(.96)}to{opacity:1;transform:none}}
@keyframes modalIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
@keyframes sparkleFloat{0%,100%{transform:translateY(0) rotate(0);opacity:.1}50%{transform:translateY(-18px) rotate(20deg);opacity:.5}}
.modal-enter{animation:modalIn .2s ease-out}
.nav-item{display:flex;width:100%;align-items:center;gap:.75rem;border-radius:.9rem;padding:.72rem 1rem;text-align:left;font-size:.875rem;font-weight:700;transition:.2s}
.nav-active{background:linear-gradient(135deg,#06b6d4,#0891b2);color:white;box-shadow:0 10px 25px rgba(6,182,212,.18)}
.card{border:1px solid rgb(226 232 240);background:white;border-radius:1.5rem;padding:1.35rem;box-shadow:0 1px 2px rgba(15,23,42,.03)}
.dark .card{border-color:rgb(30 41 59);background:rgb(15 23 42)}
.table-row{border-top:1px solid rgb(241 245 249);transition:.15s}
.table-row:hover{background:rgb(248 250 252)}
.dark .table-row{border-color:rgb(30 41 59)}
.icon-btn{display:inline-flex;height:2.2rem;width:2.2rem;align-items:center;justify-content:center;border-radius:.75rem;background:rgb(241 245 249);transition:.15s}
.icon-btn:hover{background:rgb(226 232 240);transform:translateY(-1px)}
.sparkle{position:absolute;font-size:1.25rem;color:#67e8f9;animation:sparkleFloat 4s ease-in-out infinite}
.sparkle-a{left:18%;top:22%}.sparkle-b{right:20%;top:38%;animation-delay:1.4s}.click-sparkle{position:absolute;color:#06b6d4;font-size:15px;transform:translate(-50%,-50%);animation:clickSpark .6s ease-out forwards;text-shadow:0 0 10px rgba(6,182,212,.7)}@keyframes clickSpark{0%{opacity:0;transform:translate(-50%,-50%) scale(.2)}30%{opacity:1}100%{opacity:0;transform:translate(-50%,-85px) scale(1.5) rotate(45deg)}}
@media print{aside,header,button{display:none!important}main{margin:0!important}.card{box-shadow:none}}
`;
if(typeof document!=="undefined"&&!document.getElementById("mediflow-style")){const s=document.createElement("style");s.id="mediflow-style";s.textContent=css;document.head.appendChild(s)}