import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import Pantry from './pages/Pantry.jsx';
import Register from './pages/Register.jsx';
import ShoppingList from './pages/ShoppingList.jsx';

// Setting these explicitly silences React Router's v7 upgrade warnings. startTransition stays off
// because the search box is bound to the URL and must update on every key press.
const routerFlags = { v7_startTransition: false, v7_relativeSplatPath: true };

export default function App() {
  return (
    <BrowserRouter future={routerFlags}>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/pantry" element={<Pantry />} />
                <Route path="/shopping" element={<ShoppingList />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
