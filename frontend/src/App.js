import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import { Toaster, toast } from 'sonner';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/ui/table';
import { Switch } from './components/ui/switch';
import { 
  Calendar, Car, Users, DollarSign, AlertTriangle, CheckCircle, Clock, Plus, QrCode,
  LogOut, Sun, Moon, Home, Settings, BarChart3, CreditCard, UserCheck, CarFront,
  Zap, TrendingUp, Shield, Bell
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Theme Context
const ThemeContext = React.createContext();

// Theme Provider
function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    // Check system preference
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => setIsDark(e.matches);
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  return (
    <ThemeContext.Provider value={{ isDark, setIsDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Auth Context
const AuthContext = React.createContext();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
    } catch (error) {
      console.log('Não autenticado');
    } finally {
      setLoading(false);
    }
  };

  const login = (userData, sessionToken) => {
    setUser(userData);
    // Set cookie
    document.cookie = `session_token=${sessionToken}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=None; Secure`;
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
    } catch (error) {
      console.error('Erro no logout:', error);
    }
    setUser(null);
    document.cookie = 'session_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

// Landing Page Component
function LandingPage() {
  const { isDark } = React.useContext(ThemeContext);
  const navigate = useNavigate();

  const handleLogin = () => {
    const redirectUrl = encodeURIComponent(window.location.origin + '/profile');
    window.location.href = `https://auth.emergentagent.com/?redirect=${redirectUrl}`;
  };

  return (
    <div className={`min-h-screen ${isDark ? 'dark bg-slate-900' : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'}`}>
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-16">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <CarFront className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>RentPay</h1>
              <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Manager</p>
            </div>
          </div>
          
          <Button onClick={handleLogin} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
            <UserCheck className="h-4 w-4 mr-2" />
            Entrar com Google
          </Button>
        </header>

        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 text-sm font-medium mb-6">
            <Zap className="h-4 w-4 mr-2" />
            Sistema Completo de Gestão
          </div>
          
          <h1 className={`text-5xl md:text-7xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Gerencie seu
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent block">
              Aluguel de Carros
            </span>
          </h1>
          
          <p className={`text-xl md:text-2xl mb-8 max-w-3xl mx-auto ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Sistema completo com PIX automático, controle de multas e notificações WhatsApp. 
            Transforme sua gestão em poucos cliques.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
            <Button 
              onClick={handleLogin} 
              size="lg" 
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-6"
            >
              <UserCheck className="h-5 w-5 mr-2" />
              Começar Agora - Grátis
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300`}>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <QrCode className="h-8 w-8 text-white" />
              </div>
              <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>PIX Automático</CardTitle>
              <CardDescription className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                Gere QR Codes PIX automaticamente com multas progressivas
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300`}>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Bell className="h-8 w-8 text-white" />
              </div>
              <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>WhatsApp Integration</CardTitle>
              <CardDescription className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                Envie lembretes semanais automáticos via WhatsApp
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300`}>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Dashboard Completo</CardTitle>
              <CardDescription className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                Acompanhe receitas, pagamentos e estatísticas em tempo real
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Features List */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Tudo que você precisa</h2>
            <p className="text-xl text-blue-100">Funcionalidades completas para gestão profissional</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Car, title: "Gestão de Veículos", desc: "Cadastro completo com fotos e documentos" },
              { icon: Users, title: "Clientes", desc: "Base completa de dados dos locatários" },
              { icon: CreditCard, title: "Pagamentos PIX", desc: "QR Codes automáticos com multas" },
              { icon: AlertTriangle, title: "Controle de Atraso", desc: "R$ 50/dia automático em atrasos" },
              { icon: TrendingUp, title: "Relatórios", desc: "Estatísticas e relatórios detalhados" },
              { icon: Shield, title: "Seguro & Backup", desc: "Dados protegidos na nuvem" }
            ].map((feature, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{feature.title}</h3>
                  <p className="text-blue-100">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Final */}
        <div className="text-center">
          <h2 className={`text-4xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Pronto para começar?
          </h2>
          <p className={`text-xl mb-8 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Entre agora e transforme sua gestão de aluguel de carros
          </p>
          <Button 
            onClick={handleLogin} 
            size="lg" 
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-12 py-6"
          >
            <UserCheck className="h-5 w-5 mr-2" />
            Entrar com Google - É Grátis
          </Button>
        </div>
      </div>
    </div>
  );
}

// Profile Page Component (handles OAuth callback)
function ProfilePage() {
  const { login } = React.useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleOAuthCallback = async () => {
      const fragment = location.hash;
      if (fragment && fragment.includes('session_id=')) {
        const sessionId = fragment.split('session_id=')[1];
        
        try {
          const response = await axios.post(`${API}/auth/session`, sessionId, {
            headers: { 'Content-Type': 'application/json' }
          });
          
          login(response.data.user, response.data.session_token);
          toast.success('Login realizado com sucesso!');
          navigate('/dashboard');
        } catch (error) {
          console.error('Erro no login:', error);
          toast.error('Erro ao fazer login');
          navigate('/');
        }
      } else {
        navigate('/dashboard');
      }
    };

    handleOAuthCallback();
  }, [location, login, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-lg text-slate-600">Processando login...</p>
      </div>
    </div>
  );
}

// Main Dashboard Component
function Dashboard() {
  const { user, logout } = React.useContext(AuthContext);
  const { isDark, setIsDark } = React.useContext(ThemeContext);
  const [stats, setStats] = useState({});
  const [cars, setCars] = useState([]);
  const [users, setUsers] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [overduePayments, setOverduePayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [newCar, setNewCar] = useState({
    modelo: '',
    placa: '',
    ano: '',
    cor: '',
    valor_semanal: '',
    status: 'disponivel'
  });

  const [newUser, setNewUser] = useState({
    nome: '',
    telefone: '',
    cpf: '',
    endereco: '',
    email: ''
  });

  const [newContract, setNewContract] = useState({
    user_id: '',
    car_id: '',
    dia_pagamento: '',
    valor_semanal: '',
    data_inicio: ''
  });

  const [showQRCode, setShowQRCode] = useState('');

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      await Promise.all([
        loadStats(),
        loadCars(),
        loadUsers(),
        loadContracts(),
        loadPayments(),
        loadOverduePayments()
      ]);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados do sistema');
    } finally {
      setLoading(false);
    }
  };

  const apiCall = async (url, options = {}) => {
    return axios({
      url: `${API}${url}`,
      withCredentials: true,
      ...options
    });
  };

  const loadStats = async () => {
    try {
      const response = await apiCall('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const loadCars = async () => {
    try {
      const response = await apiCall('/cars');
      setCars(response.data);
    } catch (error) {
      console.error('Erro ao carregar carros:', error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await apiCall('/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    }
  };

  const loadContracts = async () => {
    try {
      const response = await apiCall('/contracts/with-details');
      setContracts(response.data);
    } catch (error) {
      console.error('Erro ao carregar contratos:', error);
    }
  };

  const loadPayments = async () => {
    try {
      const response = await apiCall('/payments');
      setPayments(response.data);
    } catch (error) {
      console.error('Erro ao carregar pagamentos:', error);
    }
  };

  const loadOverduePayments = async () => {
    try {
      const response = await apiCall('/payments/overdue');
      setOverduePayments(response.data);
    } catch (error) {
      console.error('Erro ao carregar pagamentos em atraso:', error);
    }
  };

  const handleCreateCar = async (e) => {
    e.preventDefault();
    try {
      await apiCall('/cars', {
        method: 'POST',
        data: {
          ...newCar,
          ano: parseInt(newCar.ano),
          valor_semanal: parseFloat(newCar.valor_semanal)
        }
      });
      
      setNewCar({
        modelo: '',
        placa: '',
        ano: '',
        cor: '',
        valor_semanal: '',
        status: 'disponivel'
      });
      
      await loadCars();
      await loadStats();
      toast.success('Carro cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar carro:', error);
      toast.error('Erro ao cadastrar carro');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await apiCall('/users', {
        method: 'POST',
        data: newUser
      });
      
      setNewUser({
        nome: '',
        telefone: '',
        cpf: '',
        endereco: '',
        email: ''
      });
      
      await loadUsers();
      await loadStats();
      toast.success('Usuário cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      toast.error('Erro ao cadastrar usuário');
    }
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    try {
      await apiCall('/contracts', {
        method: 'POST',
        data: {
          ...newContract,
          dia_pagamento: parseInt(newContract.dia_pagamento),
          valor_semanal: parseFloat(newContract.valor_semanal),
          data_inicio: new Date(newContract.data_inicio).toISOString()
        }
      });
      
      setNewContract({
        user_id: '',
        car_id: '',
        dia_pagamento: '',
        valor_semanal: '',
        data_inicio: ''
      });
      
      await loadContracts();
      await loadCars();
      await loadStats();
      toast.success('Contrato criado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar contrato:', error);
      toast.error('Erro ao criar contrato');
    }
  };

  const handleCreatePayment = async (contractId, valorSemanal) => {
    try {
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      
      await apiCall('/payments', {
        method: 'POST',
        data: {
          contract_id: contractId,
          valor_original: valorSemanal,
          data_vencimento: nextWeek.toISOString()
        }
      });
      
      await loadPayments();
      await loadStats();
      toast.success('Cobrança PIX gerada com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar cobrança:', error);
      toast.error('Erro ao gerar cobrança PIX');
    }
  };

  const markAsPaid = async (paymentId) => {
    try {
      await apiCall(`/payments/${paymentId}/pay`, {
        method: 'PUT'
      });
      await loadPayments();
      await loadOverduePayments();
      await loadStats();
      toast.success('Pagamento marcado como pago!');
    } catch (error) {
      console.error('Erro ao marcar pagamento:', error);
      toast.error('Erro ao marcar pagamento');
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${isDark ? 'dark bg-slate-900' : 'bg-gradient-to-br from-slate-50 to-blue-50'} flex items-center justify-center`}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={`text-lg ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Carregando sistema...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'dark bg-slate-900' : 'bg-gradient-to-br from-slate-50 to-blue-50'}`}>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className={`text-4xl font-bold ${isDark ? 'text-white' : 'text-slate-800'} mb-2`}>
              <CarFront className="inline h-10 w-10 mr-3 text-blue-600" />
              RentPay Manager
            </h1>
            <p className={`text-lg ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Bem-vindo, {user?.name}! Sistema de Gestão de Aluguel
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Sun className="h-4 w-4" />
              <Switch
                checked={isDark}
                onCheckedChange={setIsDark}
              />
              <Moon className="h-4 w-4" />
            </div>
            <Button 
              variant="outline" 
              onClick={logout}
              className={isDark ? 'border-slate-600 text-slate-300 hover:bg-slate-800' : ''}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Total de Carros</p>
                  <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{stats.total_cars || 0}</p>
                </div>
                <Car className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Usuários</p>
                  <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{stats.total_users || 0}</p>
                </div>
                <Users className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Receita Total</p>
                  <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>R$ {(stats.total_revenue || 0).toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Pagamentos Atrasados</p>
                  <p className="text-3xl font-bold text-red-500">{stats.overdue_payments || 0}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className={`grid w-full grid-cols-6 ${isDark ? 'bg-slate-800' : 'bg-white/80'} backdrop-blur-sm`}>
            <TabsTrigger value="dashboard" className={isDark ? 'data-[state=active]:bg-slate-700' : ''}>
              <Home className="h-4 w-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="cars" className={isDark ? 'data-[state=active]:bg-slate-700' : ''}>
              <Car className="h-4 w-4 mr-2" />
              Carros
            </TabsTrigger>
            <TabsTrigger value="users" className={isDark ? 'data-[state=active]:bg-slate-700' : ''}>
              <Users className="h-4 w-4 mr-2" />
              Usuários
            </TabsTrigger>
            <TabsTrigger value="contracts" className={isDark ? 'data-[state=active]:bg-slate-700' : ''}>
              <Settings className="h-4 w-4 mr-2" />
              Contratos
            </TabsTrigger>
            <TabsTrigger value="payments" className={isDark ? 'data-[state=active]:bg-slate-700' : ''}>
              <CreditCard className="h-4 w-4 mr-2" />
              Pagamentos
            </TabsTrigger>
            <TabsTrigger value="overdue" className={isDark ? 'data-[state=active]:bg-slate-700' : ''}>
              <AlertTriangle className="h-4 w-4 mr-2" />
              Atrasados
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Status dos Carros</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Disponíveis</span>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {stats.cars_available || 0}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Alugados</span>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {stats.cars_rented || 0}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Manutenção</span>
                      <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                        {stats.cars_maintenance || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Resumo de Pagamentos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Pendentes</span>
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                        {stats.pending_payments || 0}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Pagos</span>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {stats.paid_payments || 0}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Receita Pendente</span>
                      <span className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        R$ {(stats.pending_revenue || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Cars Tab */}
          <TabsContent value="cars">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
                  <CardHeader>
                    <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Lista de Carros</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow className={isDark ? 'border-slate-700' : ''}>
                          <TableHead className={isDark ? 'text-slate-300' : ''}>Modelo</TableHead>
                          <TableHead className={isDark ? 'text-slate-300' : ''}>Placa</TableHead>
                          <TableHead className={isDark ? 'text-slate-300' : ''}>Ano</TableHead>
                          <TableHead className={isDark ? 'text-slate-300' : ''}>Valor/Semana</TableHead>
                          <TableHead className={isDark ? 'text-slate-300' : ''}>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {cars.map((car) => (
                          <TableRow key={car.id} className={isDark ? 'border-slate-700' : ''}>
                            <TableCell className={`font-medium ${isDark ? 'text-white' : ''}`}>{car.modelo}</TableCell>
                            <TableCell className={isDark ? 'text-slate-300' : ''}>{car.placa}</TableCell>
                            <TableCell className={isDark ? 'text-slate-300' : ''}>{car.ano}</TableCell>
                            <TableCell className={isDark ? 'text-slate-300' : ''}>R$ {car.valor_semanal.toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge 
                                variant="outline" 
                                className={
                                  car.status === 'disponivel' ? 'bg-green-50 text-green-700 border-green-200' :
                                  car.status === 'alugado' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                  'bg-orange-50 text-orange-700 border-orange-200'
                                }
                              >
                                {car.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Cadastrar Novo Carro</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateCar} className="space-y-4">
                    <div>
                      <Label htmlFor="modelo" className={isDark ? 'text-slate-300' : ''}>Modelo</Label>
                      <Input
                        id="modelo"
                        value={newCar.modelo}
                        onChange={(e) => setNewCar({...newCar, modelo: e.target.value})}
                        placeholder="Ex: Honda Civic"
                        required
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="placa" className={isDark ? 'text-slate-300' : ''}>Placa</Label>
                      <Input
                        id="placa"
                        value={newCar.placa}
                        onChange={(e) => setNewCar({...newCar, placa: e.target.value})}
                        placeholder="Ex: ABC-1234"
                        required
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="ano" className={isDark ? 'text-slate-300' : ''}>Ano</Label>
                        <Input
                          id="ano"
                          type="number"
                          value={newCar.ano}
                          onChange={(e) => setNewCar({...newCar, ano: e.target.value})}
                          placeholder="2020"
                          required
                          className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                        />
                      </div>
                      <div>
                        <Label htmlFor="cor" className={isDark ? 'text-slate-300' : ''}>Cor</Label>
                        <Input
                          id="cor"
                          value={newCar.cor}
                          onChange={(e) => setNewCar({...newCar, cor: e.target.value})}
                          placeholder="Branco"
                          required
                          className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="valor_semanal" className={isDark ? 'text-slate-300' : ''}>Valor por Semana (R$)</Label>
                      <Input
                        id="valor_semanal"
                        type="number"
                        step="0.01"
                        value={newCar.valor_semanal}
                        onChange={(e) => setNewCar({...newCar, valor_semanal: e.target.value})}
                        placeholder="350.00"
                        required
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Cadastrar Carro
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
                  <CardHeader>
                    <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Lista de Usuários</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow className={isDark ? 'border-slate-700' : ''}>
                          <TableHead className={isDark ? 'text-slate-300' : ''}>Nome</TableHead>
                          <TableHead className={isDark ? 'text-slate-300' : ''}>Telefone</TableHead>
                          <TableHead className={isDark ? 'text-slate-300' : ''}>CPF</TableHead>
                          <TableHead className={isDark ? 'text-slate-300' : ''}>Email</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user) => (
                          <TableRow key={user.id} className={isDark ? 'border-slate-700' : ''}>
                            <TableCell className={`font-medium ${isDark ? 'text-white' : ''}`}>{user.nome}</TableCell>
                            <TableCell className={isDark ? 'text-slate-300' : ''}>{user.telefone}</TableCell>
                            <TableCell className={isDark ? 'text-slate-300' : ''}>{user.cpf}</TableCell>
                            <TableCell className={isDark ? 'text-slate-300' : ''}>{user.email || '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Cadastrar Novo Usuário</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateUser} className="space-y-4">
                    <div>
                      <Label htmlFor="nome" className={isDark ? 'text-slate-300' : ''}>Nome Completo</Label>
                      <Input
                        id="nome"
                        value={newUser.nome}
                        onChange={(e) => setNewUser({...newUser, nome: e.target.value})}
                        placeholder="João Silva"
                        required
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="telefone" className={isDark ? 'text-slate-300' : ''}>Telefone</Label>
                      <Input
                        id="telefone"
                        value={newUser.telefone}
                        onChange={(e) => setNewUser({...newUser, telefone: e.target.value})}
                        placeholder="(11) 99999-9999"
                        required
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cpf" className={isDark ? 'text-slate-300' : ''}>CPF</Label>
                      <Input
                        id="cpf"
                        value={newUser.cpf}
                        onChange={(e) => setNewUser({...newUser, cpf: e.target.value})}
                        placeholder="000.000.000-00"
                        required
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endereco" className={isDark ? 'text-slate-300' : ''}>Endereço</Label>
                      <Input
                        id="endereco"
                        value={newUser.endereco}
                        onChange={(e) => setNewUser({...newUser, endereco: e.target.value})}
                        placeholder="Rua das Flores, 123"
                        required
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email" className={isDark ? 'text-slate-300' : ''}>Email (opcional)</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newUser.email}
                        onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                        placeholder="joao@email.com"
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Cadastrar Usuário
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Contracts Tab */}
          <TabsContent value="contracts">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
                  <CardHeader>
                    <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Contratos Ativos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {contracts.map((contract) => (
                        <div key={contract.id} className={`p-4 border rounded-lg ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Cliente</p>
                              <p className={`font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>{contract.user?.nome}</p>
                              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{contract.user?.telefone}</p>
                            </div>
                            <div>
                              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Carro</p>
                              <p className={`font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>{contract.car?.modelo}</p>
                              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{contract.car?.placa}</p>
                            </div>
                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between text-sm">
                                <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Valor:</span>
                                <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>R$ {contract.valor_semanal?.toFixed(2)}</span>
                              </div>
                              <Button 
                                size="sm" 
                                onClick={() => handleCreatePayment(contract.id, contract.valor_semanal)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <QrCode className="h-4 w-4 mr-1" />
                                Gerar PIX
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Criar Novo Contrato</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateContract} className="space-y-4">
                    <div>
                      <Label htmlFor="user_id" className={isDark ? 'text-slate-300' : ''}>Usuário</Label>
                      <Select value={newContract.user_id} onValueChange={(value) => setNewContract({...newContract, user_id: value})}>
                        <SelectTrigger className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}>
                          <SelectValue placeholder="Selecione um usuário" />
                        </SelectTrigger>
                        <SelectContent className={isDark ? 'bg-slate-700 border-slate-600' : ''}>
                          {users.map((user) => (
                            <SelectItem key={user.id} value={user.id} className={isDark ? 'text-white focus:bg-slate-600' : ''}>{user.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="car_id" className={isDark ? 'text-slate-300' : ''}>Carro</Label>
                      <Select value={newContract.car_id} onValueChange={(value) => {
                        const selectedCar = cars.find(c => c.id === value);
                        setNewContract({
                          ...newContract, 
                          car_id: value,
                          valor_semanal: selectedCar ? selectedCar.valor_semanal.toString() : ''
                        });
                      }}>
                        <SelectTrigger className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}>
                          <SelectValue placeholder="Selecione um carro" />
                        </SelectTrigger>
                        <SelectContent className={isDark ? 'bg-slate-700 border-slate-600' : ''}>
                          {cars.filter(car => car.status === 'disponivel').map((car) => (
                            <SelectItem key={car.id} value={car.id} className={isDark ? 'text-white focus:bg-slate-600' : ''}>
                              {car.modelo} - {car.placa} (R$ {car.valor_semanal.toFixed(2)})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="dia_pagamento" className={isDark ? 'text-slate-300' : ''}>Dia de Pagamento</Label>
                      <Select value={newContract.dia_pagamento} onValueChange={(value) => setNewContract({...newContract, dia_pagamento: value})}>
                        <SelectTrigger className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}>
                          <SelectValue placeholder="Escolha o dia" />
                        </SelectTrigger>
                        <SelectContent className={isDark ? 'bg-slate-700 border-slate-600' : ''}>
                          <SelectItem value="1" className={isDark ? 'text-white focus:bg-slate-600' : ''}>Segunda-feira</SelectItem>
                          <SelectItem value="2" className={isDark ? 'text-white focus:bg-slate-600' : ''}>Terça-feira</SelectItem>
                          <SelectItem value="3" className={isDark ? 'text-white focus:bg-slate-600' : ''}>Quarta-feira</SelectItem>
                          <SelectItem value="4" className={isDark ? 'text-white focus:bg-slate-600' : ''}>Quinta-feira</SelectItem>
                          <SelectItem value="5" className={isDark ? 'text-white focus:bg-slate-600' : ''}>Sexta-feira</SelectItem>
                          <SelectItem value="6" className={isDark ? 'text-white focus:bg-slate-600' : ''}>Sábado</SelectItem>
                          <SelectItem value="7" className={isDark ? 'text-white focus:bg-slate-600' : ''}>Domingo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="valor_semanal" className={isDark ? 'text-slate-300' : ''}>Valor Semanal (R$)</Label>
                      <Input
                        id="valor_semanal"
                        type="number"
                        step="0.01"
                        value={newContract.valor_semanal}
                        onChange={(e) => setNewContract({...newContract, valor_semanal: e.target.value})}
                        required
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="data_inicio" className={isDark ? 'text-slate-300' : ''}>Data de Início</Label>
                      <Input
                        id="data_inicio"
                        type="date"
                        value={newContract.data_inicio}
                        onChange={(e) => setNewContract({...newContract, data_inicio: e.target.value})}
                        required
                        className={isDark ? 'bg-slate-700 border-slate-600 text-white' : ''}
                      />
                    </div>
                    <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Contrato
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments">
            <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
              <CardHeader>
                <CardTitle className={isDark ? 'text-white' : 'text-slate-800'}>Todos os Pagamentos</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className={isDark ? 'border-slate-700' : ''}>
                      <TableHead className={isDark ? 'text-slate-300' : ''}>Data Vencimento</TableHead>
                      <TableHead className={isDark ? 'text-slate-300' : ''}>Valor Original</TableHead>
                      <TableHead className={isDark ? 'text-slate-300' : ''}>Multa</TableHead>
                      <TableHead className={isDark ? 'text-slate-300' : ''}>Total</TableHead>
                      <TableHead className={isDark ? 'text-slate-300' : ''}>Status</TableHead>
                      <TableHead className={isDark ? 'text-slate-300' : ''}>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id} className={isDark ? 'border-slate-700' : ''}>
                        <TableCell className={isDark ? 'text-slate-300' : ''}>{new Date(payment.data_vencimento).toLocaleDateString('pt-BR')}</TableCell>
                        <TableCell className={isDark ? 'text-slate-300' : ''}>R$ {payment.valor_original.toFixed(2)}</TableCell>
                        <TableCell className={isDark ? 'text-slate-300' : ''}>R$ {payment.valor_multa.toFixed(2)}</TableCell>
                        <TableCell className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>R$ {payment.valor_total.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline"
                            className={
                              payment.status === 'pago' ? 'bg-green-50 text-green-700 border-green-200' :
                              payment.status === 'atrasado' ? 'bg-red-50 text-red-700 border-red-200' :
                              'bg-yellow-50 text-yellow-700 border-yellow-200'
                            }
                          >
                            {payment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {payment.qr_code_pix && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setShowQRCode(payment.qr_code_pix)}
                                className={isDark ? 'border-slate-600 text-slate-300 hover:bg-slate-700' : ''}
                              >
                                <QrCode className="h-4 w-4" />
                              </Button>
                            )}
                            {payment.status !== 'pago' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => markAsPaid(payment.id)}
                                className="text-green-600 hover:text-green-700 border-green-200 hover:bg-green-50"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Overdue Payments Tab */}
          <TabsContent value="overdue">
            <Card className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80'} backdrop-blur-sm border-0 shadow-lg`}>
              <CardHeader>
                <CardTitle className="text-red-600">
                  <AlertTriangle className="h-5 w-5 inline mr-2" />
                  Pagamentos em Atraso
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {overduePayments.map((payment) => (
                    <div key={payment.id} className={`p-4 border-l-4 border-red-500 rounded-r-lg ${isDark ? 'bg-red-900/20 border-r border-t border-b border-red-800' : 'bg-red-50 border-r border-t border-b border-red-200'}`}>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                        <div>
                          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Vencimento</p>
                          <p className={`font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>{new Date(payment.data_vencimento).toLocaleDateString('pt-BR')}</p>
                          <p className="text-xs text-red-600">{payment.dias_atraso} dias de atraso</p>
                        </div>
                        <div>
                          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Valores</p>
                          <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Original: R$ {payment.valor_original.toFixed(2)}</p>
                          <p className="text-sm text-red-600">Multa: R$ {payment.valor_multa.toFixed(2)}</p>
                          <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>Total: R$ {payment.valor_total.toFixed(2)}</p>
                        </div>
                        <div>
                          {payment.qr_code_pix && (
                            <Button 
                              onClick={() => setShowQRCode(payment.qr_code_pix)}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <QrCode className="h-4 w-4 mr-2" />
                              Ver PIX
                            </Button>
                          )}
                        </div>
                        <div>
                          <Button 
                            onClick={() => markAsPaid(payment.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Marcar Pago
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {overduePayments.length === 0 && (
                    <div className="text-center py-8">
                      <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                      <p className={isDark ? 'text-slate-300' : 'text-slate-500'}>Nenhum pagamento em atraso! 🎉</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* QR Code Modal */}
        <Dialog open={!!showQRCode} onOpenChange={() => setShowQRCode('')}>
          <DialogContent className={`sm:max-w-md ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
            <DialogHeader>
              <DialogTitle className={isDark ? 'text-white' : 'text-slate-800'}>QR Code PIX</DialogTitle>
              <DialogDescription className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                Escaneie este código para realizar o pagamento
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center p-6">
              {showQRCode && (
                <img src={showQRCode} alt="QR Code PIX" className="max-w-full h-auto rounded-lg" />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Toaster />
    </div>
  );
}

// Protected Route Component
function ProtectedRoute({ children }) {
  const { user, loading } = React.useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
}

// Main App Component
function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;