const INITIAL_DATA = [
  {
    id: "CASE-2023-001",
    date: "2023-10-24",
    desc: "Traffic accident involving two motorcycles at Borella Junction.",
    location: "Borella",
    status: "Open",
    assignedCourt: "Magistrate Court Fort", 
    parties: [
      {
        name: "Saman Perera",
        nic: "851234567V",
        role: "Victim",
        isHospitalized: true,
        hospitalName: "National Hospital Colombo",
        medicalReport: null 
      },
      {
        name: "Nimal Silva",
        nic: "901234567V",
        role: "Accused",
        isHospitalized: false,
        hospitalName: "",
        medicalReport: null
      }
    ]
  },
  {
    id: "CASE-2023-002",
    date: "2023-10-25",
    desc: "Physical altercation at public market.",
    location: "Pettah",
    status: "Investigating",
    assignedCourt: "Magistrate Court Fort",
    parties: [
      {
        name: "Kamal Gunaratne",
        nic: "781234567V",
        role: "Victim",
        isHospitalized: true,
        hospitalName: "National Hospital Colombo",
        medicalReport: null
      }
    ]
  },
  {
    id: "CASE-2023-005",
    date: "2023-10-26",
    desc: "Pedestrian hit by three-wheeler.",
    location: "Maradana",
    status: "Open",
    assignedCourt: "Magistrate Court Kaduwela",
    parties: [
      {
        name: "Sunil Bandara",
        nic: "651234567V",
        role: "Victim",
        isHospitalized: true,
        hospitalName: "General Hospital Kandy",
        medicalReport: null
      }
    ]
  }
];


const DB_KEY = "justiceflow_master_db_v2";


export const executeSQLQuery = (type: string, payload?: any) => {
  
 
  let currentData = [];
  const stored = localStorage.getItem(DB_KEY);

  if (stored) {
    currentData = JSON.parse(stored);
  } else {
    currentData = INITIAL_DATA;
    localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DATA));
  }

 
  if (type === 'SELECT') {
    return currentData;
  }

 
  if (type === 'INSERT' && payload) {
   
    currentData = [payload, ...currentData];
    
   
    localStorage.setItem(DB_KEY, JSON.stringify(currentData));
    
    console.log("New case created successfully:", payload.id);
    return currentData;
  }

  
  if (type === 'UPDATE' && payload) {
    const caseIndex = currentData.findIndex((c: any) => c.id === payload.id);

    if (caseIndex !== -1) {
      currentData[caseIndex] = payload;
      localStorage.setItem(DB_KEY, JSON.stringify(currentData));
      console.log("Database updated successfully for Case:", payload.id);
      return currentData;
    }
  }

  return [];
};


export const resetDB = () => {
    localStorage.removeItem(DB_KEY);
    window.location.reload();
}