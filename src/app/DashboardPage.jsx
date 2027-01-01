import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BadgeCheck, Bitcoin, CalendarDays, CheckCircle2, HeartPulse, ListTodo, RefreshCcw, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { requireSupabase } from '../lib/supabase';
import { staffRoles } from './moduleConfig';
import { workspacePath } from './workspaceRoutes';

const memberCards = [
  { table: 'goals', label: 'Active goals', icon: TrendingUp, path: 'wellbeing', filter: ['status','active'] },
  { table: 'habits', label: 'Habits', icon: HeartPulse, path: 'wellbeing', filter: ['status','active'] },
  { table: 'appointments', label: 'Appointments', icon: CalendarDays, path: 'appointments' },
  { table: 'tasks', label: 'Open tasks', icon: ListTodo, path: 'tasks', filter: ['status','open'] }
];
const staffCards = [
  { table: 'memberships', label: 'Active members', icon: Users, path: 'team', filter: ['status','active'] },
  { table: 'programme_enrolments', label: 'Enrolments', icon: TrendingUp, path: 'programmes' },
  { table: 'appointments', label: 'Appointments', icon: CalendarDays, path: 'appointments' },
  { table: 'workflow_approvals', label: 'Pending approvals', icon: CheckCircle2, path: 'governance', filter: ['status','pending'] }
];
const gemWorkspaceUrl = import.meta.env.VITE_GEM_WORKSPACE_URL || 'https://support371-gem-enterprise.vercel.app/app/workspace';

function AutoVideo({label,src,poster}) {
  const ref = useRef(null);
  useEffect(() => { const el=ref.current; if(!el) return undefined; el.muted=true;
    const o=new IntersectionObserver(([e])=>{ if(e.isIntersecting&&e.intersectionRatio>=0.35) el.play().catch(()=>undefined); else el.pause(); },{threshold:[0,0.35,0.6]});
    o.observe(el); return ()=>o.disconnect(); },[]);
  return <video ref={ref} src={src} poster={poster} autoPlay muted loop playsInline preload="auto" aria-label={`${label} video`} onClick={(e)=>{e.currentTarget.muted=!e.currentTarget.muted; e.currentTarget.controls=!e.currentTarget.muted;}}/>;
}
export default function DashboardPage() {
  const auth = useAuth();
  const [state, setState] = useState({ loading: true, error: '', counts: [], intake: null, connectionCount: 0, kyc: null });
  const cards = staffRoles.includes(auth.role) ? staffCards : memberCards;
  const showOwnerReadiness = staffRoles.includes(auth.role);

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: '' }));
    try {
      const client = requireSupabase();
      const [counts, intakeResult, connectionResult, kycResult] = await Promise.all([
        Promise.all(cards.map(async (card) => {
          let query = client.from(card.table).select('id', { count: 'exact', head: true }).eq('organization_id', auth.organization.id);
          if (card.filter) query = query.eq(card.filter[0], card.filter[1]);
          const { count, error } = await query;
          if (error) throw error;
          return { ...card, count: count || 0 };
        })),
        showOwnerReadiness
          ? client.from('organization_service_intakes').select('engagement_type,project_name,management_mode,status,updated_at').eq('organization_id', auth.organization.id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
        showOwnerReadiness
          ? client.from('integration_connections').select('id', { count: 'exact', head: true }).eq('organization_id', auth.organization.id).eq('status', 'connected')
          : Promise.resolve({ count: 0, error: null }),
        staffRoles.includes(auth.role)
          ? client.from('kyc_cases').select('id', { count: 'exact', head: true }).eq('organization_id', auth.organization.id).in('status', ['submitted','under_review'])
          : client.from('kyc_cases').select('status,reviewer_message').eq('organization_id', auth.organization.id).eq('subject_user_id', auth.user.id).maybeSingle()
      ]);
      if (intakeResult.error) throw intakeResult.error;
      if (connectionResult.error) throw connectionResult.error;
      if (kycResult.error) throw kycResult.error;
      setState({ loading: false, error: '', counts, intake: intakeResult.data, connectionCount: connectionResult.count || 0, kyc: staffRoles.includes(auth.role) ? { status: 'queue', count: kycResult.count || 0 } : kycResult.data });
    } catch (error) { setState((current) => ({ ...current, loading: false, error: error.message, counts: [] })); }
  }, [auth.organization.id, auth.role, auth.user.id, cards, showOwnerReadiness]);

  useEffect(() => { load(); }, [load]);

  return <section className="workspace-page dashboard-page"><header className="workspace-heading"><div><span className="workspace-eyebrow">{auth.organization.name} · {auth.role.replaceAll('_',' ')}</span><h1>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {auth.profile.display_name || auth.profile.full_name}</h1><p>Your secure view of property, digital assets, business and well-being — and the work that moves them forward.</p></div></header>
    {!state.loading && <Link className={`dashboard-kyc-banner kyc-${state.kyc?.status || 'not_started'}`} to={workspacePath(auth.organization,'verification')}><BadgeCheck/><div><strong>{staffRoles.includes(auth.role) ? `${state.kyc?.count || 0} KYC cases need attention` : `KYC: ${(state.kyc?.status || 'not started').replaceAll('_',' ')}`}</strong><span>{staffRoles.includes(auth.role) ? 'Open the authorized review and approval queue.' : state.kyc?.status === 'approved' ? 'Identity verification is approved.' : 'Complete or review identity verification before sensitive services are activated.'}</span></div><ArrowUpRight/></Link>}
    {state.error && <div className="form-alert error">{state.error}<button onClick={load}><RefreshCcw size={15}/></button></div>}
    <div className="metric-grid">{state.loading ? Array.from({length:4},(_,i)=><div className="metric-card skeleton" key={i}/>) : state.counts.map(({label,count,icon:Icon,path})=><Link className="metric-card" to={workspacePath(auth.organization,path)} key={label}><div className="metric-icon"><Icon/></div><span>{label}</span><strong>{count}</strong><ArrowUpRight className="metric-arrow"/></Link>)}</div>
    <div className="dashboard-grid"><div className="dashboard-panel"><div className="panel-heading"><div><span>FOCUS</span><h2>Your next best steps</h2></div></div><div className="action-list"><Link to={workspacePath(auth.organization,'wellbeing')}><HeartPulse/><div><strong>Update wellbeing progress</strong><span>Record a check-in, goal or habit.</span></div><ArrowUpRight/></Link><Link to={workspacePath(auth.organization,'wealth')}><TrendingUp/><div><strong>Review your wealth plan</strong><span>Keep user-entered targets and balances current.</span></div><ArrowUpRight/></Link><Link to={workspacePath(auth.organization,'crypto')}><Bitcoin/><div><strong>Open Crypto Services</strong><span>Review education, intelligence and governed service access.</span></div><ArrowUpRight/></Link><Link to={workspacePath(auth.organization,'appointments')}><CalendarDays/><div><strong>Coordinate an appointment</strong><span>Request or review an upcoming session.</span></div><ArrowUpRight/></Link></div></div>
      <aside className="dashboard-panel calm-panel"><span>PRIVATE BY DESIGN</span><h2>Your role defines this view</h2><p>Supabase Row Level Security limits every query to your active IWW organization, role and explicit member scope.</p><Link to={workspacePath(auth.organization,'settings')}>Review privacy preferences <ArrowUpRight size={15}/></Link></aside></div>
    <section className="dashboard-video-panel"><div className="panel-heading"><div><span>WATCH</span><h2>Your service videos</h2></div></div><div className="dashboard-video-grid">{[['Property & Wealth','/media/videos/wealth-realestate.mp4','/media/redesign/wealth-plan.webp'],['Digital Assets','/media/videos/digital-assets.mp4','/media/redesign/wealth-plan.webp'],['Infrastructure & Protection','/media/videos/asset-infrastructure.mp4','/media/redesign/community-circle.webp'],['Business Division','/media/videos/division-hub-modern.mp4','/media/redesign/wellbeing-session.webp']].map(([label,src,poster])=><figure key={label}><AutoVideo label={label} src={src} poster={poster}/><figcaption>{label}</figcaption></figure>)}</div></section>
    {showOwnerReadiness && <section className="owner-readiness"><div className="owner-readiness-head"><div><span>OWNER READINESS</span><h2>Managed workspace status</h2><p>Your IWW product workspace stays technically independent while GEM Workspace OS coordinates the wider client engagement, team and approved services.</p></div><span className={`status-pill ${state.intake?.status || 'active'}`}>{state.intake?.status || 'existing workspace'}</span></div><div className="owner-readiness-grid"><div className="owner-readiness-item"><span>Engagement</span><strong>{state.intake?.engagement_type?.replaceAll('_',' ') || 'Existing organization'}</strong><small>{state.intake?.project_name || 'Current IWW tenant retained and protected.'}</small></div><div className="owner-readiness-item"><span>Management</span><strong>{state.intake?.management_mode?.replaceAll('_',' ') || 'GEM-supported'}</strong><small>Owner, admin and operations permissions remain server-authoritative.</small></div><div className="owner-readiness-item"><span>Connected services</span><strong>{state.connectionCount} active</strong><small>Approved centrally and exposed here only for this organization.</small></div></div><div className="owner-readiness-actions"><a className="app-button primary" href={gemWorkspaceUrl}>Open GEM Workspace OS <ArrowUpRight size={15}/></a><Link className="app-button secondary" to={workspacePath(auth.organization,'team')}><Users size={15}/> Manage team</Link><Link className="app-button secondary" to={workspacePath(auth.organization,'governance')}><ShieldCheck size={15}/> Review governance</Link></div></section>}
  </section>;
}
