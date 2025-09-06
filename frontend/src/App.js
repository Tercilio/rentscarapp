import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/ui/table';
import { Calendar, Car, Users, DollarSign, AlertTriangle, CheckCircle, Clock, Plus, QrCode } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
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

  const loadStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const loadCars = async () => {
    try {
      const response = await axios.get(`${API}/cars`);
      setCars(response.data);
    } catch (error) {
      console.error('Erro ao carregar carros:', error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await axios.get(`${API}/users`);
      setUsers(response.data);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    }
  };

  const loadContracts = async () => {
    try {
      const response = await axios.get(`${API}/contracts/with-details`);
      setContracts(response.data);
    } catch (error) {
      console.error('Erro ao carregar contratos:', error);
    }
  };

  const loadPayments = async () => {
    try {
      const response = await axios.get(`${API}/payments`);
      setPayments(response.data);
    } catch (error) {
      console.error('Erro ao carregar pagamentos:', error);
    }
  };

  const loadOverduePayments = async () => {
    try {
      const response = await axios.get(`${API}/payments/overdue`);
      setOverduePayments(response.data);
    } catch (error) {
      console.error('Erro ao carregar pagamentos em atraso:', error);
    }
  };

  const handleCreateCar = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/cars`, {
        ...newCar,
        ano: parseInt(newCar.ano),
        valor_semanal: parseFloat(newCar.valor_semanal)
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
      await axios.post(`${API}/users`, newUser);
      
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
      await axios.post(`${API}/contracts`, {
        ...newContract,
        dia_pagamento: parseInt(newContract.dia_pagamento),
        valor_semanal: parseFloat(newContract.valor_semanal),
        data_inicio: new Date(newContract.data_inicio).toISOString()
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
      
      await axios.post(`${API}/payments`, {
        contract_id: contractId,
        valor_original: valorSemanal,
        data_vencimento: nextWeek.toISOString()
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
      await axios.put(`${API}/payments/${paymentId}/pay`);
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg text-slate-600">Carregando sistema...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">🚗 RentPay Manager</h1>
          <p className="text-lg text-slate-600">Sistema de Gestão de Aluguel de Carros com PIX</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total de Carros</p>
                  <p className="text-2xl font-bold text-slate-800">{stats.total_cars || 0}</p>
                </div>
                <Car className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Usuários</p>
                  <p className="text-2xl font-bold text-slate-800">{stats.total_users || 0}</p>
                </div>
                <Users className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Receita Total</p>
                  <p className="text-2xl font-bold text-slate-800">R$ {(stats.total_revenue || 0).toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Pagamentos Atrasados</p>
                  <p className="text-2xl font-bold text-red-600">{stats.overdue_payments || 0}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 bg-white/80 backdrop-blur-sm">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="cars">Carros</TabsTrigger>
            <TabsTrigger value="users">Usuários</TabsTrigger>
            <TabsTrigger value="contracts">Contratos</TabsTrigger>
            <TabsTrigger value="payments">Pagamentos</TabsTrigger>
            <TabsTrigger value="overdue">Atrasados</TabsTrigger>
          </TabsList>

          {/* Dashboard */}
          <TabsContent value="dashboard">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Status dos Carros</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Disponíveis</span>
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        {stats.cars_available || 0}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Alugados</span>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700">
                        {stats.cars_rented || 0}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Manutenção</span>
                      <Badge variant="outline" className="bg-orange-50 text-orange-700">
                        {stats.cars_maintenance || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Resumo de Pagamentos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Pendentes</span>
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                        {stats.pending_payments || 0}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Pagos</span>
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        {stats.paid_payments || 0}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Receita Pendente</span>
                      <span className="text-sm font-semibold">R$ {(stats.pending_revenue || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Cars */}
          <TabsContent value="cars">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle>Lista de Carros</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Modelo</TableHead>
                          <TableHead>Placa</TableHead>
                          <TableHead>Ano</TableHead>
                          <TableHead>Valor/Semana</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {cars.map((car) => (
                          <TableRow key={car.id}>
                            <TableCell className="font-medium">{car.modelo}</TableCell>
                            <TableCell>{car.placa}</TableCell>
                            <TableCell>{car.ano}</TableCell>
                            <TableCell>R$ {car.valor_semanal.toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge 
                                variant="outline" 
                                className={
                                  car.status === 'disponivel' ? 'bg-green-50 text-green-700' :
                                  car.status === 'alugado' ? 'bg-blue-50 text-blue-700' :
                                  'bg-orange-50 text-orange-700'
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

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Cadastrar Novo Carro</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateCar} className="space-y-4">
                    <div>
                      <Label htmlFor="modelo">Modelo</Label>
                      <Input
                        id="modelo"
                        value={newCar.modelo}
                        onChange={(e) => setNewCar({...newCar, modelo: e.target.value})}
                        placeholder="Ex: Honda Civic"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="placa">Placa</Label>
                      <Input
                        id="placa"
                        value={newCar.placa}
                        onChange={(e) => setNewCar({...newCar, placa: e.target.value})}
                        placeholder="Ex: ABC-1234"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="ano">Ano</Label>
                        <Input
                          id="ano"
                          type="number"
                          value={newCar.ano}
                          onChange={(e) => setNewCar({...newCar, ano: e.target.value})}
                          placeholder="2020"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="cor">Cor</Label>
                        <Input
                          id="cor"
                          value={newCar.cor}
                          onChange={(e) => setNewCar({...newCar, cor: e.target.value})}
                          placeholder="Branco"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="valor_semanal">Valor por Semana (R$)</Label>
                      <Input
                        id="valor_semanal"
                        type="number"
                        step="0.01"
                        value={newCar.valor_semanal}
                        onChange={(e) => setNewCar({...newCar, valor_semanal: e.target.value})}
                        placeholder="350.00"
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Cadastrar Carro
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users */}
          <TabsContent value="users">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle>Lista de Usuários</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead>Telefone</TableHead>
                          <TableHead>CPF</TableHead>
                          <TableHead>Email</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.nome}</TableCell>
                            <TableCell>{user.telefone}</TableCell>
                            <TableCell>{user.cpf}</TableCell>
                            <TableCell>{user.email || '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Cadastrar Novo Usuário</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateUser} className="space-y-4">
                    <div>
                      <Label htmlFor="nome">Nome Completo</Label>
                      <Input
                        id="nome"
                        value={newUser.nome}
                        onChange={(e) => setNewUser({...newUser, nome: e.target.value})}
                        placeholder="João Silva"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="telefone">Telefone</Label>
                      <Input
                        id="telefone"
                        value={newUser.telefone}
                        onChange={(e) => setNewUser({...newUser, telefone: e.target.value})}
                        placeholder="(11) 99999-9999"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="cpf">CPF</Label>
                      <Input
                        id="cpf"
                        value={newUser.cpf}
                        onChange={(e) => setNewUser({...newUser, cpf: e.target.value})}
                        placeholder="000.000.000-00"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="endereco">Endereço</Label>
                      <Input
                        id="endereco"
                        value={newUser.endereco}
                        onChange={(e) => setNewUser({...newUser, endereco: e.target.value})}
                        placeholder="Rua das Flores, 123"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email (opcional)</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newUser.email}
                        onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                        placeholder="joao@email.com"
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Cadastrar Usuário
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Contracts */}
          <TabsContent value="contracts">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle>Contratos Ativos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {contracts.map((contract) => (
                        <div key={contract.id} className="p-4 border rounded-lg bg-slate-50">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-sm text-slate-600">Cliente</p>
                              <p className="font-medium">{contract.user?.nome}</p>
                              <p className="text-xs text-slate-500">{contract.user?.telefone}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">Carro</p>
                              <p className="font-medium">{contract.car?.modelo}</p>
                              <p className="text-xs text-slate-500">{contract.car?.placa}</p>
                            </div>
                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between text-sm">
                                <span>Valor:</span>
                                <span className="font-medium">R$ {contract.valor_semanal?.toFixed(2)}</span>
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

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Criar Novo Contrato</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateContract} className="space-y-4">
                    <div>
                      <Label htmlFor="user_id">Usuário</Label>
                      <Select value={newContract.user_id} onValueChange={(value) => setNewContract({...newContract, user_id: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um usuário" />
                        </SelectTrigger>
                        <SelectContent>
                          {users.map((user) => (
                            <SelectItem key={user.id} value={user.id}>{user.nome}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="car_id">Carro</Label>
                      <Select value={newContract.car_id} onValueChange={(value) => {
                        const selectedCar = cars.find(c => c.id === value);
                        setNewContract({
                          ...newContract, 
                          car_id: value,
                          valor_semanal: selectedCar ? selectedCar.valor_semanal.toString() : ''
                        });
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um carro" />
                        </SelectTrigger>
                        <SelectContent>
                          {cars.filter(car => car.status === 'disponivel').map((car) => (
                            <SelectItem key={car.id} value={car.id}>
                              {car.modelo} - {car.placa} (R$ {car.valor_semanal.toFixed(2)})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="dia_pagamento">Dia de Pagamento</Label>
                      <Select value={newContract.dia_pagamento} onValueChange={(value) => setNewContract({...newContract, dia_pagamento: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Escolha o dia" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Segunda-feira</SelectItem>
                          <SelectItem value="2">Terça-feira</SelectItem>
                          <SelectItem value="3">Quarta-feira</SelectItem>
                          <SelectItem value="4">Quinta-feira</SelectItem>
                          <SelectItem value="5">Sexta-feira</SelectItem>
                          <SelectItem value="6">Sábado</SelectItem>
                          <SelectItem value="7">Domingo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="valor_semanal">Valor Semanal (R$)</Label>
                      <Input
                        id="valor_semanal"
                        type="number"
                        step="0.01"
                        value={newContract.valor_semanal}
                        onChange={(e) => setNewContract({...newContract, valor_semanal: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="data_inicio">Data de Início</Label>
                      <Input
                        id="data_inicio"
                        type="date"
                        value={newContract.data_inicio}
                        onChange={(e) => setNewContract({...newContract, data_inicio: e.target.value})}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Contrato
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Payments */}
          <TabsContent value="payments">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Todos os Pagamentos</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data Vencimento</TableHead>
                      <TableHead>Valor Original</TableHead>
                      <TableHead>Multa</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>{new Date(payment.data_vencimento).toLocaleDateString('pt-BR')}</TableCell>
                        <TableCell>R$ {payment.valor_original.toFixed(2)}</TableCell>
                        <TableCell>R$ {payment.valor_multa.toFixed(2)}</TableCell>
                        <TableCell className="font-bold">R$ {payment.valor_total.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline"
                            className={
                              payment.status === 'pago' ? 'bg-green-50 text-green-700' :
                              payment.status === 'atrasado' ? 'bg-red-50 text-red-700' :
                              'bg-yellow-50 text-yellow-700'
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
                              >
                                <QrCode className="h-4 w-4" />
                              </Button>
                            )}
                            {payment.status !== 'pago' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => markAsPaid(payment.id)}
                                className="text-green-600 hover:text-green-700"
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

          {/* Overdue Payments */}
          <TabsContent value="overdue">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-red-600">
                  <AlertTriangle className="h-5 w-5 inline mr-2" />
                  Pagamentos em Atraso
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {overduePayments.map((payment) => (
                    <div key={payment.id} className="p-4 border-l-4 border-red-500 bg-red-50 rounded-r-lg">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                        <div>
                          <p className="text-sm text-slate-600">Vencimento</p>
                          <p className="font-medium">{new Date(payment.data_vencimento).toLocaleDateString('pt-BR')}</p>
                          <p className="text-xs text-red-600">{payment.dias_atraso} dias de atraso</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">Valores</p>
                          <p className="text-sm">Original: R$ {payment.valor_original.toFixed(2)}</p>
                          <p className="text-sm text-red-600">Multa: R$ {payment.valor_multa.toFixed(2)}</p>
                          <p className="font-bold">Total: R$ {payment.valor_total.toFixed(2)}</p>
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
                    <div className="text-center py-8 text-slate-500">
                      <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                      <p>Nenhum pagamento em atraso! 🎉</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* QR Code Modal */}
        <Dialog open={!!showQRCode} onOpenChange={() => setShowQRCode('')}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>QR Code PIX</DialogTitle>
              <DialogDescription>
                Escaneie este código para realizar o pagamento
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center p-6">
              {showQRCode && (
                <img src={showQRCode} alt="QR Code PIX" className="max-w-full h-auto" />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export default App;