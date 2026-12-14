import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Users, FlaskConical, BarChart3, Shield, Search, Plus, Edit, Trash2,
  Crown, TrendingUp, Activity, DollarSign,
  Eye, Bell, Send, CheckCircle2
} from 'lucide-react';

interface User {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  age: number | null;
  father_name: string | null;
  skill_level: string;
  subscription_tier: string;
  subscription_expiry: string | null;
  safety_score: number;
  avatar_url: string | null;
  created_at: string;
}

interface Recipe {
  id: string;
  name_en: string;
  name_am: string;
  category: string;
  difficulty: string;
  is_premium: boolean;
  created_at: string;
}


const Admin: React.FC = () => {
  const { t, language , tx } = useLanguage();
  const { isAdmin, isSuperAdmin, user, authorizationLoading } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('users');

  // Recipe form state
  const [isRecipeDialogOpen, setIsRecipeDialogOpen] = useState(false);
  const [recipeForm, setRecipeForm] = useState({
    name_en: '', name_am: '', description_en: '', description_am: '',
    category: 'soap', difficulty: 'beginner', is_premium: false,
    ingredients: '[]', steps: '[]', safety_requirements: '[]',
  });

  // User management state
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isUserDetailOpen, setIsUserDetailOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState({
    full_name: '', father_name: '', phone: '', age: '', skill_level: 'beginner',
    subscription_tier: 'free', safety_score: '100',
  });

  // Notification state
  const [notifTarget, setNotifTarget] = useState<'all' | 'specific'>('all');
  const [notifSelectedUsers, setNotifSelectedUsers] = useState<string[]>([]);
  const [notifForm, setNotifForm] = useState({
    title_en: '', title_am: '', message_en: '', message_am: '', type: 'info', link: '',
  });
  const [sendingNotif, setSendingNotif] = useState(false);


  useEffect(() => {
    if (authorizationLoading) return;
    if (!isAdmin && !isSuperAdmin) {
      navigate('/dashboard');
      return;
    }
    fetchData();
    
  }, [isAdmin, isSuperAdmin, authorizationLoading, navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, recipesRes] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('recipes').select('*').order('created_at', { ascending: false }),
      ]);

      if (usersRes.error) throw usersRes.error;
      if (recipesRes.error) throw recipesRes.error;
      if (usersRes.data) setUsers(usersRes.data);
      if (recipesRes.data) setRecipes(recipesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error(tx('መረጃ መጫን አልተቻለም', 'Failed to load data', "Odeeffannoo fe'uun hin danda'amne"));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUserRole = async (userId: string, role: 'user' | 'admin') => {
    if (!isSuperAdmin) { toast.error('Only superadmins can change roles'); return; }
    try {
      const { data: existingRole } = await supabase.from('user_roles').select('*').eq('user_id', userId).single();
      if (existingRole) {
        await supabase.from('user_roles').update({ role }).eq('user_id', userId);
      } else {
        await supabase.from('user_roles').insert({ user_id: userId, role });
      }
      toast.success('User role updated successfully');
    } catch (error) {
      console.error('Error updating role:', error);
      toast.error('Failed to update user role');
    }
  };

  const openEditUser = (u: User) => {
    setEditingUser(u);
    setUserForm({
      full_name: u.full_name || '', father_name: u.father_name || '', phone: u.phone || '',
      age: u.age?.toString() || '', skill_level: u.skill_level || 'beginner',
      subscription_tier: u.subscription_tier || 'free', safety_score: String(u.safety_score ?? 100),
    });
    setIsUserDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!editingUser) return;
    try {
      const { error } = await supabase.from('profiles').update({
        full_name: userForm.full_name,
        father_name: userForm.father_name || null,
        phone: userForm.phone || null,
        age: userForm.age ? parseInt(userForm.age) : null,
        skill_level: userForm.skill_level as any,
        subscription_tier: userForm.subscription_tier as any,
        safety_score: parseInt(userForm.safety_score) || 100,
      } as any).eq('user_id', editingUser.user_id);
      if (error) throw error;
      toast.success('User updated successfully');
      setIsUserDialogOpen(false);
      setEditingUser(null);
      fetchData();
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
    }
  };

  const handleDeleteUser = async (u: User) => {
    if (!confirm(`Are you sure you want to delete user "${u.full_name}"? This will remove their profile and all associated data.`)) return;
    try {
      // Delete related data first
      await Promise.all([
        supabase.from('achievements').delete().eq('user_id', u.user_id),
        supabase.from('experiments').delete().eq('user_id', u.user_id),
        supabase.from('notifications').delete().eq('user_id', u.user_id),
        supabase.from('user_roles').delete().eq('user_id', u.user_id),
        supabase.from('lab_notebook').delete().eq('user_id', u.user_id),
      ]);
      const { error } = await supabase.from('profiles').delete().eq('user_id', u.user_id);
      if (error) throw error;
      toast.success('User deleted successfully');
      fetchData();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user. Some data may require manual cleanup.');
    }
  };

  const openViewUser = (u: User) => {
    setViewingUser(u);
    setIsUserDetailOpen(true);
  };

  const handleSendNotification = async () => {
    if (!notifForm.title_en || !notifForm.message_en || !notifForm.title_am || !notifForm.message_am) {
      toast.error('Please fill in all title and message fields');
      return;
    }
    if (notifTarget === 'specific' && notifSelectedUsers.length === 0) {
      toast.error('Please select at least one user');
      return;
    }

    setSendingNotif(true);
    try {
      const targetUsers = notifTarget === 'all' ? users : users.filter(u => notifSelectedUsers.includes(u.user_id));
      const notifications = targetUsers.map(u => ({
        user_id: u.user_id,
        title_en: notifForm.title_en,
        title_am: notifForm.title_am,
        message_en: notifForm.message_en,
        message_am: notifForm.message_am,
        type: notifForm.type,
        link: notifForm.link || null,
      }));

      // Insert in batches of 100
      for (let i = 0; i < notifications.length; i += 100) {
        const batch = notifications.slice(i, i + 100);
        const { error } = await supabase.from('notifications').insert(batch);
        if (error) throw error;
      }

      toast.success(`Notification sent to ${targetUsers.length} user(s)`);
      setNotifForm({ title_en: '', title_am: '', message_en: '', message_am: '', type: 'info', link: '' });
      setNotifSelectedUsers([]);
    } catch (error) {
      console.error('Error sending notification:', error);
      toast.error('Failed to send notification');
    } finally {
      setSendingNotif(false);
    }
  };

  const toggleUserSelection = (userId: string) => {
    setNotifSelectedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateRecipe = async () => {
    try {
      const { error } = await supabase.from('recipes').insert({
        name_en: recipeForm.name_en, name_am: recipeForm.name_am,
        description_en: recipeForm.description_en, description_am: recipeForm.description_am,
        category: recipeForm.category,
        difficulty: recipeForm.difficulty as 'beginner' | 'intermediate' | 'advanced',
        is_premium: recipeForm.is_premium,
        ingredients: JSON.parse(recipeForm.ingredients),
        steps: JSON.parse(recipeForm.steps),
        safety_requirements: JSON.parse(recipeForm.safety_requirements),
      });
      if (error) throw error;
      toast.success('Recipe created successfully');
      setIsRecipeDialogOpen(false);
      fetchData();
      setRecipeForm({ name_en: '', name_am: '', description_en: '', description_am: '', category: 'soap', difficulty: 'beginner', is_premium: false, ingredients: '[]', steps: '[]', safety_requirements: '[]' });
    } catch (error) {
      console.error('Error creating recipe:', error);
      toast.error('Failed to create recipe');
    }
  };

  const handleDeleteRecipe = async (id: string) => {
    if (!confirm('Are you sure you want to delete this recipe?')) return;
    try {
      const { error } = await supabase.from('recipes').delete().eq('id', id);
      if (error) throw error;
      toast.success('Recipe deleted');
      fetchData();
    } catch (error) { toast.error('Failed to delete recipe'); }
  };


  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredRecipes = recipes.filter(r =>
    r.name_en?.toLowerCase().includes(searchTerm.toLowerCase()) || r.name_am?.includes(searchTerm)
  );

  const totalUsers = users.length;
  const premiumUsers = users.filter(u => u.subscription_tier === 'premium').length;
  const institutionUsers = users.filter(u => u.subscription_tier === 'institution').length;
  const avgSafetyScore = users.length > 0
    ? Math.round(users.reduce((sum, u) => sum + (u.safety_score || 0), 0) / users.length) : 0;

  if (!isAdmin && !isSuperAdmin) return null;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{t('admin.title')}</h1>
              <p className="text-muted-foreground">
                {isSuperAdmin ? tx('ዋና አስተዳዳሪ', 'Superadmin Access', 'Hayyama bulchaa olaanaa') : tx('የአስተዳዳሪ መዳረሻ', 'Admin Access', 'Hayyama bulchaa')}
              </p>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t('common.search')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9 w-64" />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/20"><Users className="h-5 w-5 text-primary" /></div>
                <div><p className="text-2xl font-bold">{totalUsers}</p><p className="text-sm text-muted-foreground">{t('admin.users')}</p></div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-ethiopian-gold/10 to-ethiopian-gold/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-ethiopian-gold/20"><Crown className="h-5 w-5 text-ethiopian-gold" /></div>
                <div><p className="text-2xl font-bold">{premiumUsers}</p><p className="text-sm text-muted-foreground">{tx('', "Premium")}</p></div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-science/10 to-science/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-science/20"><FlaskConical className="h-5 w-5 text-science" /></div>
                <div><p className="text-2xl font-bold">{recipes.length}</p><p className="text-sm text-muted-foreground">{tx('', "Recipes")}</p></div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-success/10 to-success/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-success/20"><Shield className="h-5 w-5 text-success" /></div>
                <div><p className="text-2xl font-bold">{avgSafetyScore}%</p><p className="text-sm text-muted-foreground">{tx('', "Avg Safety")}</p></div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto gap-1 mb-6">
            <TabsTrigger value="users" className="flex items-center gap-1 text-xs whitespace-normal min-h-9"><Users className="h-4 w-4" />{t('admin.users')}</TabsTrigger>
            <TabsTrigger value="recipes" className="flex items-center gap-1 text-xs whitespace-normal min-h-9"><FlaskConical className="h-4 w-4" />{t('admin.recipes')}</TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-1 text-xs whitespace-normal min-h-9"><Bell className="h-4 w-4" />{tx('', "Notify")}</TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-1 text-xs whitespace-normal min-h-9"><BarChart3 className="h-4 w-4" />{t('admin.analytics')}</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{t('admin.users')}</CardTitle>
                  <CardDescription>{tx('', "Full user management — view, edit, change roles, and remove users")}</CardDescription>
                </div>
                <Badge variant="outline" className="text-sm">{filteredUsers.length} {tx('', "users")}</Badge>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{tx('', "User")}</TableHead>
                          <TableHead>{tx('', "Email")}</TableHead>
                          <TableHead>{tx('', "Phone")}</TableHead>
                          <TableHead>{tx('', "Level")}</TableHead>
                          <TableHead>{tx('', "Subscription")}</TableHead>
                          <TableHead>{tx('', "Safety")}</TableHead>
                          <TableHead>{tx('', "Joined")}</TableHead>
                          <TableHead>{tx('', "Actions")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.map((u) => (
                          <TableRow key={u.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary overflow-hidden">
                                  {u.avatar_url ? <img src={u.avatar_url} className="w-full h-full object-cover" /> : u.full_name?.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-medium text-sm">{u.full_name}</p>
                                  {u.father_name && <p className="text-xs text-muted-foreground">{u.father_name}</p>}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">{u.email}</TableCell>
                            <TableCell className="text-sm">{u.phone || '-'}</TableCell>
                            <TableCell><Badge variant="secondary" className="text-xs">{t(`recipe.${u.skill_level}`)}</Badge></TableCell>
                            <TableCell>
                              <Badge className={
                                u.subscription_tier === 'premium' ? 'bg-ethiopian-gold text-foreground' :
                                u.subscription_tier === 'institution' ? 'bg-science text-primary-foreground' : 'bg-muted'
                              }>{t(`sub.${u.subscription_tier}`)}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                                  <div className="h-full bg-primary transition-all" style={{ width: `${u.safety_score || 0}%` }} />
                                </div>
                                <span className="text-xs">{u.safety_score || 0}%</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {new Date(u.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openViewUser(u)} title={tx('', "View")}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditUser(u)} title={tx('', "Edit")}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                {isSuperAdmin && (
                                  <>
                                    <Select defaultValue="user" onValueChange={(value) => handleUpdateUserRole(u.user_id, value as 'user' | 'admin')}>
                                      <SelectTrigger className="w-20 h-8 text-xs"><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="user">{tx('', "User")}</SelectItem>
                                        <SelectItem value="admin">{tx('', "Admin")}</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDeleteUser(u)} title={tx('', "Delete")}>
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* User Edit Dialog */}
            <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{tx('', "Edit User:")}{editingUser?.full_name}</DialogTitle>
                  <DialogDescription>{tx('', "Update user profile information")}</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>{tx('', "Full Name")}</Label><Input value={userForm.full_name} onChange={(e) => setUserForm({...userForm, full_name: e.target.value})} /></div>
                    <div className="space-y-2"><Label>{tx('', "Father's Name")}</Label><Input value={userForm.father_name} onChange={(e) => setUserForm({...userForm, father_name: e.target.value})} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>{tx('', "Phone")}</Label><Input value={userForm.phone} onChange={(e) => setUserForm({...userForm, phone: e.target.value})} /></div>
                    <div className="space-y-2"><Label>{tx('', "Age")}</Label><Input type="number" value={userForm.age} onChange={(e) => setUserForm({...userForm, age: e.target.value})} /></div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2"><Label>{tx('', "Skill Level")}</Label>
                      <Select value={userForm.skill_level} onValueChange={(v) => setUserForm({...userForm, skill_level: v})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">{tx('', "Beginner")}</SelectItem>
                          <SelectItem value="intermediate">{tx('', "Intermediate")}</SelectItem>
                          <SelectItem value="advanced">{tx('', "Advanced")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2"><Label>{tx('', "Subscription")}</Label>
                      <Select value={userForm.subscription_tier} onValueChange={(v) => setUserForm({...userForm, subscription_tier: v})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="free">{tx('', "Free")}</SelectItem>
                          <SelectItem value="premium">{tx('', "Premium")}</SelectItem>
                          <SelectItem value="institution">{tx('', "Institution")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2"><Label>{tx('', "Safety Score")}</Label><Input type="number" max={100} min={0} value={userForm.safety_score} onChange={(e) => setUserForm({...userForm, safety_score: e.target.value})} /></div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsUserDialogOpen(false)}>{tx('', "Cancel")}</Button>
                  <Button onClick={handleSaveUser}>{tx('', "Save Changes")}</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* User Detail Dialog */}
            <Dialog open={isUserDetailOpen} onOpenChange={setIsUserDetailOpen}>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{tx('', "User Details")}</DialogTitle>
                </DialogHeader>
                {viewingUser && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary overflow-hidden">
                        {viewingUser.avatar_url ? <img src={viewingUser.avatar_url} className="w-full h-full object-cover" /> : viewingUser.full_name?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold">{viewingUser.full_name}</h3>
                        {viewingUser.father_name && <p className="text-sm text-muted-foreground">{tx('', "Father:")}{viewingUser.father_name}</p>}
                        <p className="text-sm text-muted-foreground">{viewingUser.email}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="p-3 bg-muted/50 rounded-lg"><span className="text-muted-foreground">{tx('', "Phone:")}</span> <span className="font-medium">{viewingUser.phone || 'N/A'}</span></div>
                      <div className="p-3 bg-muted/50 rounded-lg"><span className="text-muted-foreground">{tx('', "Age:")}</span> <span className="font-medium">{viewingUser.age || 'N/A'}</span></div>
                      <div className="p-3 bg-muted/50 rounded-lg"><span className="text-muted-foreground">{tx('', "Skill:")}</span> <Badge variant="secondary" className="ml-1">{viewingUser.skill_level}</Badge></div>
                      <div className="p-3 bg-muted/50 rounded-lg"><span className="text-muted-foreground">{tx('', "Plan:")}</span> <Badge className="ml-1">{viewingUser.subscription_tier}</Badge></div>
                      <div className="p-3 bg-muted/50 rounded-lg"><span className="text-muted-foreground">{tx('', "Safety:")}</span> <span className="font-medium">{viewingUser.safety_score}%</span></div>
                      <div className="p-3 bg-muted/50 rounded-lg"><span className="text-muted-foreground">{tx('', "Joined:")}</span> <span className="font-medium">{new Date(viewingUser.created_at).toLocaleDateString()}</span></div>
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsUserDetailOpen(false)}>{tx('', "Close")}</Button>
                  {viewingUser && <Button onClick={() => { setIsUserDetailOpen(false); openEditUser(viewingUser); }}>{tx('', "Edit User")}</Button>}
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Recipes Tab */}
          <TabsContent value="recipes">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{t('admin.recipes')}</CardTitle>
                  <CardDescription>{tx('', "Manage chemistry recipes")}</CardDescription>
                </div>
                <Dialog open={isRecipeDialogOpen} onOpenChange={setIsRecipeDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2"><Plus className="h-4 w-4" />{tx('', "Add Recipe")}</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{tx('', "Create New Recipe")}</DialogTitle>
                      <DialogDescription>{tx('', "Add a new chemistry recipe to the platform")}</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2"><Label>{tx('', "Name (English)")}</Label><Input value={recipeForm.name_en} onChange={(e) => setRecipeForm({...recipeForm, name_en: e.target.value})} /></div>
                        <div className="space-y-2"><Label>{tx('', "Name (Amharic)")}</Label><Input value={recipeForm.name_am} onChange={(e) => setRecipeForm({...recipeForm, name_am: e.target.value})} /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2"><Label>{tx('', "Description (EN)")}</Label><Textarea value={recipeForm.description_en} onChange={(e) => setRecipeForm({...recipeForm, description_en: e.target.value})} /></div>
                        <div className="space-y-2"><Label>{tx('', "Description (AM)")}</Label><Textarea value={recipeForm.description_am} onChange={(e) => setRecipeForm({...recipeForm, description_am: e.target.value})} /></div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2"><Label>{tx('', "Category")}</Label>
                          <Select value={recipeForm.category} onValueChange={(v) => setRecipeForm({...recipeForm, category: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="soap">{tx('', "Soap")}</SelectItem><SelectItem value="detergent">{tx('', "Detergent")}</SelectItem><SelectItem value="cleaner">{tx('', "Cleaner")}</SelectItem><SelectItem value="cosmetic">{tx('', "Cosmetic")}</SelectItem></SelectContent></Select>
                        </div>
                        <div className="space-y-2"><Label>{tx('', "Difficulty")}</Label>
                          <Select value={recipeForm.difficulty} onValueChange={(v) => setRecipeForm({...recipeForm, difficulty: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="beginner">{tx('', "Beginner")}</SelectItem><SelectItem value="intermediate">{tx('', "Intermediate")}</SelectItem><SelectItem value="advanced">{tx('', "Advanced")}</SelectItem></SelectContent></Select>
                        </div>
                        <div className="space-y-2"><Label>{tx('', "Premium")}</Label><div className="flex items-center h-10"><Switch checked={recipeForm.is_premium} onCheckedChange={(c) => setRecipeForm({...recipeForm, is_premium: c})} /></div></div>
                      </div>
                      <div className="space-y-2"><Label>{tx('', "Ingredients (JSON)")}</Label><Textarea value={recipeForm.ingredients} onChange={(e) => setRecipeForm({...recipeForm, ingredients: e.target.value})} className="font-mono text-sm" /></div>
                      <div className="space-y-2"><Label>{tx('', "Steps (JSON)")}</Label><Textarea value={recipeForm.steps} onChange={(e) => setRecipeForm({...recipeForm, steps: e.target.value})} className="font-mono text-sm" /></div>
                      <div className="space-y-2"><Label>{tx('', "Safety Requirements (JSON)")}</Label><Textarea value={recipeForm.safety_requirements} onChange={(e) => setRecipeForm({...recipeForm, safety_requirements: e.target.value})} className="font-mono text-sm" /></div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsRecipeDialogOpen(false)}>{tx('', "Cancel")}</Button>
                      <Button onClick={handleCreateRecipe}>{tx('', "Create Recipe")}</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader><TableRow><TableHead>{tx('', "Name")}</TableHead><TableHead>{tx('', "Category")}</TableHead><TableHead>{tx('', "Difficulty")}</TableHead><TableHead>{tx('', "Premium")}</TableHead><TableHead>{tx('', "Actions")}</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {filteredRecipes.map((recipe) => (
                          <TableRow key={recipe.id}>
                            <TableCell className="font-medium">{tx(recipe.name_am, recipe.name_en)}</TableCell>
                            <TableCell><Badge variant="secondary">{tx('', recipe.category.charAt(0).toUpperCase() + recipe.category.slice(1))}</Badge></TableCell>
                            <TableCell><Badge className={recipe.difficulty === 'advanced' ? 'bg-destructive' : recipe.difficulty === 'intermediate' ? 'bg-accent' : 'bg-primary'}>{t(`recipe.${recipe.difficulty}`)}</Badge></TableCell>
                            <TableCell>{recipe.is_premium ? <Crown className="h-4 w-4 text-ethiopian-gold" /> : <span className="text-muted-foreground">—</span>}</TableCell>
                            <TableCell>
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteRecipe(recipe.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" />{tx('', "Send Notifications")}</CardTitle>
                <CardDescription>{tx('', "Send announcements to all users or specific individuals")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Target Selection */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">{tx('', "Send To")}</Label>
                  <div className="flex gap-3">
                    <Button variant={notifTarget === 'all' ? 'default' : 'outline'} onClick={() => setNotifTarget('all')} className="flex items-center gap-2">
                      <Users className="h-4 w-4" />{tx('', "All Users (")}{users.length})
                    </Button>
                    <Button variant={notifTarget === 'specific' ? 'default' : 'outline'} onClick={() => setNotifTarget('specific')} className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />{tx('', "Specific Users")}</Button>
                  </div>
                </div>

                {/* User selection for specific */}
                {notifTarget === 'specific' && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">{tx('', "Select Users (")}{notifSelectedUsers.length} {tx('', "selected)")}</Label>
                    <div className="max-h-48 overflow-y-auto border rounded-lg p-2 space-y-1">
                      {users.map(u => (
                        <label key={u.user_id} className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifSelectedUsers.includes(u.user_id)}
                            onChange={() => toggleUserSelection(u.user_id)}
                            className="rounded"
                          />
                          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                            {u.full_name?.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{u.full_name}</p>
                            <p className="text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notification Form */}
                <div className="grid gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>{tx('', "Title (English) *")}</Label><Input value={notifForm.title_en} onChange={(e) => setNotifForm({...notifForm, title_en: e.target.value})} placeholder={tx('', "Safety update available!")} /></div>
                    <div className="space-y-2"><Label>{tx('', "Title (Amharic) *")}</Label><Input value={notifForm.title_am} onChange={(e) => setNotifForm({...notifForm, title_am: e.target.value})} placeholder="አዲስ የደህንነት መረጃ!" /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>{tx('', "Message (English) *")}</Label><Textarea value={notifForm.message_en} onChange={(e) => setNotifForm({...notifForm, message_en: e.target.value})} placeholder={tx('', "We have exciting new content...")} rows={3} /></div>
                    <div className="space-y-2"><Label>{tx('', "Message (Amharic) *")}</Label><Textarea value={notifForm.message_am} onChange={(e) => setNotifForm({...notifForm, message_am: e.target.value})} placeholder="አዲስ ይዘት አለን..." rows={3} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>{tx('', "Type")}</Label>
                      <Select value={notifForm.type} onValueChange={(v) => setNotifForm({...notifForm, type: v})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="info">{tx('', "ℹ️ Info")}</SelectItem>
                          <SelectItem value="success">{tx('', "✅ Success")}</SelectItem>
                          <SelectItem value="warning">{tx('', "⚠️ Warning")}</SelectItem>
                          <SelectItem value="announcement">{tx('', "📢 Announcement")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2"><Label>{tx('', "Link (optional)")}</Label><Input value={notifForm.link} onChange={(e) => setNotifForm({...notifForm, link: e.target.value})} placeholder="/safety-history" /></div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button onClick={handleSendNotification} disabled={sendingNotif} size="lg" className="flex items-center gap-2">
                    {sendingNotif ? (
                      <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground" /> {tx('', "Sending...")}</>
                    ) : (
                      <><Send className="h-4 w-4" /> {tx('', "Send Notification")}</>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" />{tx('', "User Growth")}</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">{tx('', "Total Users")}</span><span className="text-2xl font-bold">{totalUsers}</span></div>
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">{tx('', "Premium Subscribers")}</span><span className="text-xl font-semibold text-ethiopian-gold">{premiumUsers}</span></div>
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">{tx('', "Institutions")}</span><span className="text-xl font-semibold text-science">{institutionUsers}</span></div>
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">{tx('', "Conversion Rate")}</span><span className="text-xl font-semibold">{totalUsers > 0 ? Math.round(((premiumUsers + institutionUsers) / totalUsers) * 100) : 0}%</span></div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-primary" />{tx('', "Platform Health")}</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">{tx('', "Average Safety Score")}</span><span className="text-2xl font-bold text-primary">{avgSafetyScore}%</span></div>
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">{tx('', "Total Recipes")}</span><span className="text-xl font-semibold">{recipes.length}</span></div>
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">{tx('', "Registered Users")}</span><span className="text-xl font-semibold">{totalUsers}</span></div>
                  </div>
                </CardContent>
              </Card>
              <Card className="md:col-span-2">
                <CardHeader><CardTitle className="flex items-center gap-2"><DollarSign className="h-5 w-5 text-primary" />{tx('', "Revenue Overview")}</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-6 text-center">
                    <div className="p-4 rounded-lg bg-muted/50"><p className="text-sm text-muted-foreground mb-1">{tx('', "Monthly Estimate")}</p><p className="text-3xl font-bold text-ethiopian-gold">{(premiumUsers * 199 + institutionUsers * 999).toLocaleString()} ETB</p></div>
                    <div className="p-4 rounded-lg bg-muted/50"><p className="text-sm text-muted-foreground mb-1">{tx('', "Premium Revenue")}</p><p className="text-3xl font-bold">{(premiumUsers * 199).toLocaleString()} ETB</p></div>
                    <div className="p-4 rounded-lg bg-muted/50"><p className="text-sm text-muted-foreground mb-1">{tx('', "Institution Revenue")}</p><p className="text-3xl font-bold">{(institutionUsers * 999).toLocaleString()} ETB</p></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </Layout>
  );
};

export default Admin;
