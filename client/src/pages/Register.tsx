import React, { useState } from 'react';
import { Wallet, Lock, User, Mail, School, BadgeCheck, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios, { AxiosError } from 'axios';

// Lista fakulteta za autocomplete
const fakultetiSrbije = [
  "Fakultet organizacionih nauka (FON)",
  "Elektrotehnički fakultet (ETF)",
  "Ekonomski fakultet u Beogradu",
  "Pravni fakultet u Beogradu",
  "Filozofski fakultet u Novom Sadu",
  "Fakultet tehničkih nauka (FTN)",
  "Elektronski fakultet u Nišu",
  "Ekonomski fakultet u Kragujevcu",
  "Mašinski fakultet u Beogradu",
  "Singidunum",
  "RAF - Računarski fakultet"
];

const Register = () => {
  const [formData, setFormData] = useState({
    username: null, password: null, email: null,
    firstName: null, lastName: null, indexNumber: null, faculty: null
  });
  const [suggestions, setSuggestions] = useState([]);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleFacultyChange = (e) => {
    const value = e.target.value;
    setFormData({...formData, faculty: value});
    if (value.length > 1) {
      const filtered = fakultetiSrbije.filter(f => f.toLowerCase().includes(value.toLowerCase()));
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };
const handleRegister = async (e: React.FormEvent) => {
  e.preventDefault();
  setError(null); // Resetuj prethodnu grešku

  try {
    await axios.post('http://localhost:5001/api/register', formData);
    // Ako uspe, možemo koristiti mali "toast" ili direktan navigate
    navigate('/login', { state: { message: "Nalog je kreiran!" } });
  } catch (err) {
    const axiosError = err as AxiosError<{message: string}>;
    setError(axiosError.response?.data?.message || "Došlo je do greške na mreži.");
  } 
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#ffffff] py-10">
      <div className="max-w-2xl w-full p-8 bg-white shadow-xl rounded-3xl border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#2c3854]">Studentski <span className="text-[#2d3a7f]">Dosije</span></h1>
          <p className="text-gray-500">Popuni podatke za pristup kampusu</p>
        </div>

        <form onSubmit={handleRegister}  className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Ime i Prezime */}
          <input className="input-style" placeholder="Ime" onChange={e => setFormData({...formData, firstName: e.target.value})} required />
          <input className="input-style" placeholder="Prezime" onChange={e => setFormData({...formData, lastName: e.target.value})} required />
          
          {/* Username i Email */}
          <div className="relative">
            <User className="absolute left-3 top-3 text-gray-400" size={18} />
            <input className="input-style pl-10" placeholder="Username" onChange={e => setFormData({...formData, username: e.target.value})} required />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
            <input className="input-style pl-10" type="email" placeholder="Email" onChange={e => setFormData({...formData, email: e.target.value})} required />
          </div>

          {/* Index i Fakultet */}
          <div className="relative">
            <BadgeCheck className="absolute left-3 top-3 text-gray-400" size={18} />
            <input className="input-style pl-10" placeholder="Broj indexa (npr. 2020/0001)" onChange={e => setFormData({...formData, indexNumber: e.target.value})} required />
          </div>
          
          <div className="relative">
            <School className="absolute left-3 top-3 text-gray-400" size={18} />
            <input 
              className="input-style pl-10" 
              placeholder="Fakultet" 
              value={formData.faculty}
              onChange={handleFacultyChange}
              required 
            />
            {suggestions.length > 0 && (
              <ul className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1">
                {suggestions.map((s, i) => (
                  <li key={i} className="p-2 hover:bg-gray-100 cursor-pointer text-sm" onClick={() => {
                    setFormData({...formData, faculty: s});
                    setSuggestions([]);
                  }}>{s}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="md:col-span-2">
            <input className="input-style w-full" type="password" placeholder="Lozinka" onChange={e => setFormData({...formData, password: e.target.value})} required />
          </div>

          {error && (
  <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl flex items-center animate-shake">
    <div className="flex-shrink-0">
      <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
    </div>
    <div className="ml-3">
      <p className="text-sm text-red-700 font-medium">{error}</p>
    </div>
  </div>
)}

          <button className="md:col-span-2 bg-[#2d3a7f] text-white py-3 rounded-xl font-bold hover:bg-[#1e2756] transition-all flex items-center justify-center gap-2">
            Završi registraciju <ArrowRight size={18} />
          </button>


        </form>
      </div>
    </div>
  );
};

// Pomoćni stil (dodaj u index.css ili kao tailwind klase)
// 
export default Register;