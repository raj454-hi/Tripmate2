import {Routes,Route,Navigate} from 'react-router-dom';
import Navbar from './components/navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import CreateTrip from './pages/CreateTrip';
import Expenses from './pages/Expenses';
import SplitMoney from './pages/SplitMoney';
import TripFund from './pages/TripFund';
import Login from './pages/Login';
import Register from './pages/Register';

function Private({children}){return localStorage.getItem('tripmateToken')?<>{children}</>:<Navigate to="/login" replace/>}
export default function App(){return <><Navbar/><Routes>
<Route path="/" element={<Home/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/>
<Route path="/dashboard" element={<Private><Dashboard/></Private>}/><Route path="/create-trip" element={<Private><CreateTrip/></Private>}/><Route path="/expenses" element={<Private><Expenses/></Private>}/><Route path="/split-money/:tripId" element={<Private><SplitMoney/></Private>}/><Route path="/trip-fund/:tripId" element={<Private><TripFund/></Private>}/>
<Route path="*" element={<Navigate to="/" replace/>}/></Routes></>}
