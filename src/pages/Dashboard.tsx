import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Shield, FlaskConical, History, Sparkles, HeartPulse, Calculator, Siren, ArrowRight } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { t } = useLanguage();
  const { profile, user } = useAuth();
  const [counts, setCounts] = useState({ experiments: 0, analyses: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      const [experiments, analyses] = await Promise.all([
        supabase.from('experiments').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('safety_analyses').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      ]);
      if (!active) return;
      setError(Boolean(experiments.error || analyses.error));
      setCounts({ experiments: experiments.count ?? 0, analyses: analyses.count ?? 0 });
      setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, [user]);
  const stats = [
    { label: t('safety.score'), value: `${profile?.safety_score ?? 0}%`, icon: Shield },
    { label: t('dash.experiments'), value: counts.experiments, icon: FlaskConical },
    { label: t('dash.analyses'), value: counts.analyses, icon: History },
  ];
  const actions = [
    { path: '/what-if', label: t('tools.mixing'), icon: Sparkles },
    { path: '/human-impact', label: t('tools.impact'), icon: HeartPulse },
    { path: '/calculator', label: t('nav.calculator'), icon: Calculator },
    { path: '/emergency-response', label: t('tools.emergency'), icon: Siren },
  ];
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">{t('dash.welcome')}, {profile?.full_name?.split(' ')[0] || t('common.user')}</h1>
        <p className="text-muted-foreground mb-8">{t('dash.safetyOverview')}</p>
        {error && <p role="alert" className="text-destructive mb-4">{t('dash.loadError')}</p>}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon }, index) => (
            <Card key={label}><CardContent className="pt-6 flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10"><Icon className="h-5 w-5 text-primary" /></div>
              <div><p className="text-3xl font-bold">{index > 0 && (loading || error) ? '—' : value}</p><p className="text-sm text-muted-foreground">{label}</p></div>
            </CardContent></Card>
          ))}
        </div>
        <h2 className="text-xl font-semibold mb-4">{t('dash.quickActions')}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {actions.map(({ path, label, icon: Icon }) => (
            <Button key={path} asChild variant="outline" className="h-auto p-4 justify-start whitespace-normal text-left">
              <Link to={path}><Icon className="h-5 w-5 mr-3 shrink-0" />{label}</Link>
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap justify-between items-center gap-4 border-t border-border pt-6">
          <h2 className="text-lg font-semibold">{t('tools.history')}</h2>
          <Button asChild variant="ghost"><Link to="/safety-history">{t('common.view')}<ArrowRight className="h-4 w-4 ml-2" /></Link></Button>
        </div>
      </div>
    </Layout>
  );
};
export default Dashboard;
