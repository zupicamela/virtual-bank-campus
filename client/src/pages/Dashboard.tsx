import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Importi modularnih komponenti
import { Navbar } from '../components/Dashboard/Navbar';
import { BalanceCard } from '../components/Dashboard/BalanceCard';
import { StatsCard } from '../components/Dashboard/StatsCard';
import { FacultyInfo } from '../components/Dashboard/FacultyInfo';
import { SavingsCard } from '../components/Dashboard/SavingsCard';
import { TransferForm } from '../components/Dashboard/TransferForm';
import { TransactionHistory } from '../components/Dashboard/TransactionHistory';
import { SavingsModal } from '../components/Dashboard/SavingsModal';

const Dashboard = () => {
  // --- STATE UPRAVLJANJE ---
  const [userData, setUserData] = useState<any>(null);
  const [goals, setGoals] = useState([]);
  const [transactions, setTransactions] = useState([]);
  
  // Stanja za Transfer Formu
  const [receiverUsername, setReceiverUsername] = useState('');
  const [amount, setAmount] = useState('');
  const [transferMsg, setTransferMsg] = useState({ type: '', text: '' });

  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | '', text: string }>({ type: '', text: '' });

  // Stanja za Modal (Štednja i Novi Ciljevi)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'add' | 'newGoal'>('add');

  const totalSavings = goals.reduce((acc: number, goal: any) => acc + goal.currentAmount, 0);
  // --- INICIJALIZACIJA PODATAKA ---
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUserData(parsedUser);
      fetchAllData(parsedUser.id);
    }
  }, []);

  // Funkcija koja osvežava sve podatke sa servera
// U Dashboard.tsx zameni fetchAllData funkciju
const fetchAllData = async (userId: number) => {
  try {
    // Koristimo novu GET rutu za korisnika umesto POST login rute
    const [txRes, goalRes, userRes] = await Promise.all([
      axios.get(`http://localhost:5001/api/transactions/${userId}`),
      axios.get(`http://localhost:5001/api/goals/${userId}`),
      axios.get(`http://localhost:5001/api/users/${userId}`) 
    ]);
    
    // Ako su svi pozivi uspeli, setujemo stanja
    setTransactions(txRes.data);
    setGoals(goalRes.data);
    
    if (userRes.data) {
      setUserData(userRes.data);
      // Ažuriramo localStorage da balans ostane i nakon osvežavanja stranice
      localStorage.setItem('user', JSON.stringify(userRes.data));
    }
    
    console.log("Podaci uspešno osveženi!");
  } catch (err) {
    console.error("Greška pri sinhronizaciji podataka:", err);
    // Ako dobiješ grešku ovde, verovatno ruta na backendu nije dobro definisana
  }
};

  // --- HANDLERI ZA AKCIJE ---

  // 1. Slanje novca drugom studentu
  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setTransferMsg({ type: '', text: '' });

    try {
      const response = await axios.post('http://localhost:5001/api/transfer', {
        senderId: userData.id,
        receiverUsername,
        amount
      });

      // Update lokalno i osveži listu
      await fetchAllData(userData.id);
      setTransferMsg({ type: 'success', text: response.data.message });
      setReceiverUsername(''); setAmount('');

    } catch (err: any) {
      setTransferMsg({ 
        type: 'error', 
        text: err.response?.data?.message || "Transfer nije uspeo." 
      });
    }
  };

  // 2. Potvrda u Modalu (Bilo da je uplata na štednju ili kreiranje novog cilja)
const handleModalConfirm = async (amount: number, goalName?: string) => {
  try {
    if (modalType === 'add') {
      await axios.post('http://localhost:5001/api/savings/transfer', { 
        userId: userData.id, 
        amount: amount 
      });
      setStatusMsg({ type: 'success', text: 'Novac uspešno raspoređen po ciljevima!' });
    } else {
      await axios.post('http://localhost:5001/api/goals', { 
        name: goalName, 
        targetAmount: amount, 
        userId: userData.id 
      });
      setStatusMsg({ type: 'success', text: `Cilj "${goalName}" je kreiran!` });
    }
    
    await fetchAllData(userData.id);
    setIsModalOpen(false);

    // Automatski skloni poruku nakon 3 sekunde
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 3000);

  } catch (err: any) {
    // UMESTO ALERT-A:
    setStatusMsg({ 
      type: 'error', 
      text: err.response?.data?.message || "Server nije dostupan" 
    });
    // Čak i ako je greška, zatvaramo modal da ne "zaglavi", a poruka će biti vidljiva na Dashboardu
    setIsModalOpen(false); 
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 4000);
  }
};

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (!userData) return null;

  return (
    <div className="min-h-screen bg-[#f8f9fa] font-sans pb-12 transition-all">
      
      <Navbar onLogout={handleLogout} />

      {/* Modal za pametnu štednju */}
      <SavingsModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onConfirm={handleModalConfirm}
        type={modalType}

      />

{statusMsg.text && (
  <div className={`fixed top-24 right-6 z-[60] px-6 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 animate-in slide-in-from-right duration-300 ${
    statusMsg.type === 'success' ? 'bg-green-50 border-green-100 text-green-600' : 'bg-red-50 border-red-100 text-red-600'
  }`}>
    <div className={`p-1.5 rounded-lg ${statusMsg.type === 'success' ? 'bg-green-100' : 'bg-red-100'}`}>
      {statusMsg.type === 'success' ? '✅' : '❌'}
    </div>
    <span className="font-bold text-sm">{statusMsg.text}</span>
  </div>
)}


      <main className="max-w-6xl mx-auto p-6">
        
        {/* Pozdravna sekcija */}
        <div className="mb-8">
          <h2 className="text-3xl font-black text-[#2c3854] tracking-tight">
            Zdravo, {userData.firstName}! 👋
          </h2>
          <p className="text-gray-500 font-medium">Virtual Bank Campus Dashboard</p>
        </div>

        {/* GLAVNE KARTICE (Gore) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <BalanceCard 
            balance={userData.balance} 
            savings={totalSavings}
            firstName={userData.firstName} 
            lastName={userData.lastName} 
          />
          <StatsCard points={userData.points} />
          
          {/* SavingsCard sada prima listu ciljeva za Waterfall prikaz */}
          <SavingsCard 
            goals={goals} 
            onAdd={() => { setModalType('add'); setIsModalOpen(true); }} 
            onNewGoal={() => { setModalType('newGoal'); setIsModalOpen(true); }}
          />
          
          <FacultyInfo 
            faculty={userData.faculty} 
            indexNumber={userData.indexNumber} 
          />
        </div>

        {/* DONJI GRID (Transfer i Istorija) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2">
            <TransferForm 
              receiverUsername={receiverUsername}
              setReceiverUsername={setReceiverUsername}
              amount={amount}
              setAmount={setAmount}
              onTransfer={handleTransfer}
              message={transferMsg}
              availableBalance={userData.balance - totalSavings} // Raspoloživo je ono što nije u štednji
            />
          </div>
          
          <div className="lg:col-span-1">
            <TransactionHistory transactions={transactions} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;