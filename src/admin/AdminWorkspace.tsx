import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertCircle, ArrowDownToLine, ArrowUpRight, BadgeCheck, BarChart3, BookOpen,
  Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleDollarSign, Clock3,
  FileText, Globe2, Image, LayoutDashboard, Loader2, LogOut, Menu, MessageSquare,
  Package, Plus, RefreshCw, Search, Settings, Shield, ShieldCheck, SlidersHorizontal,
  Sparkles, Users, X, Laptop, Eye, Pencil, Trash2, UploadCloud, ExternalLink, LockKeyhole
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { adminSupabase } from './lib/supabase';

type Profile = { user_id: string; email: string; role: string; display_name: string | null; is_active: boolean };
type Row = Record<string, any>;
type Section = 'overview'|'content'|'releases'|'subscriptions'|'customers'|'blog'|'media'|'reviews'|'approvals'|'settings'|'admins'|'audit';
const nav: { id: Section; label: string; group: string; icon: React.ElementType; hint: string }[] = [
  { id:'overview', label:'Overview', group:'Workspace', icon:LayoutDashboard, hint:'Product and website health' },
  { id:'content', label:'Website content', group:'Website', icon:Globe2, hint:'Edit published website copy' },
  { id:'blog', label:'Blog & articles', group:'Website', icon:BookOpen, hint:'Manage articles and SEO metadata' },
  { id:'media', label:'Media library', group:'Website', icon:Image, hint:'Manage website assets' },
  { id:'reviews', label:'Reviews', group:'Website', icon:MessageSquare, hint:'Moderate customer reviews' },
  { id:'settings', label:'Site settings & SEO', group:'Website', icon:Settings, hint:'Analytics, SEO and brand settings' },
  { id:'releases', label:'Software releases', group:'Software', icon:Package, hint:'Installer, version and release notes' },
  { id:'subscriptions', label:'Subscriptions', group:'Software', icon:CircleDollarSign, hint:'Manage Free and Pro entitlements' },
  { id:'customers', label:'Customers & users', group:'Software', icon:Users, hint:'Search registered accounts' },
  { id:'approvals', label:'Approvals', group:'Governance', icon:BadgeCheck, hint:'Review submitted changes' },
  { id:'admins', label:'Admin team', group:'Governance', icon:Shield, hint:'Manage administrator access' },
  { id:'audit', label:'Audit log', group:'Governance', icon:Activity, hint:'Review administrative activity' },
];

const cx = (...v: (string|false|null|undefined)[]) => v.filter(Boolean).join(' ');
const money = (cents: number, currency='USD') => new Intl.NumberFormat('en-US',{style:'currency',currency}).format((Number(cents)||0)/100);
const date = (v?: string|null) => v ? new Date(v).toLocaleString() : '—';
const errorText = (e: any) => e?.message || e?.details || 'Something went wrong. Please try again.';
const inputClass = 'w-full rounded-xl border border-white/10 bg-[#0c111c] px-3.5 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/10';
const btn = 'inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50';
const primary = cx(btn,'bg-sky-500 text-white hover:bg-sky-400');
const secondary = cx(btn,'border border-white/10 bg-white/[.04] text-slate-200 hover:bg-white/[.08]');
const danger = cx(btn,'border border-rose-400/20 bg-rose-400/10 text-rose-200 hover:bg-rose-400/15');

function Panel({children, className=''}:{children:React.ReactNode;className?:string}) { return <section className={cx('rounded-2xl border border-white/[.08] bg-[#101725] shadow-[0_12px_40px_rgba(0,0,0,.12)]',className)}>{children}</section>; }
function PanelHead({title,sub,action}:{title:string;sub?:string;action?:React.ReactNode}) { return <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[.07] px-5 py-4"><div><h2 className="text-sm font-semibold text-white">{title}</h2>{sub&&<p className="mt-1 text-xs text-slate-500">{sub}</p>}</div>{action}</div>; }
function Empty({label='No records found'}:{label?:string}) { return <div className="px-5 py-12 text-center text-sm text-slate-500">{label}</div>; }
function Table({columns,rows,onRow}:{columns:{key:string;label:string;render?:(r:Row)=>React.ReactNode}[];rows:Row[];onRow?:(r:Row)=>void}) {
  if (!rows.length) return <Empty />;
  return <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-white/[.07] text-[11px] uppercase tracking-wider text-slate-500">{columns.map(c=><th key={c.key} className="whitespace-nowrap px-5 py-3 font-semibold">{c.label}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r.id||r.user_id||r.key||i} onClick={()=>onRow?.(r)} className={cx('border-b border-white/[.05] last:border-0',onRow&&'cursor-pointer hover:bg-white/[.025]')}>{columns.map(c=><td key={c.key} className="max-w-[340px] px-5 py-3.5 text-slate-300">{c.render?c.render(r):String(r[c.key]??'—')}</td>)}</tr>)}</tbody></table></div>;
}
function Status({value}:{value:string}) { const v=(value||'unknown').toLowerCase(); const color=['active','published','approved','available','succeeded','owner'].includes(v)?'bg-emerald-400/10 text-emerald-300': ['pending','submitted','in_review','draft','trialing'].includes(v)?'bg-amber-400/10 text-amber-300':['rejected','failed','expired','cancelled','inactive','refunded'].includes(v)?'bg-rose-400/10 text-rose-300':'bg-slate-400/10 text-slate-300'; return <span className={cx('rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize',color)}>{(value||'unknown').replaceAll('_',' ')}</span>; }
function Field({label,children}:{label:string;children:React.ReactNode}) { return <label className="block space-y-1.5"><span className="text-xs font-medium text-slate-400">{label}</span>{children}</label>; }
function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:React.ReactNode}) { return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] shadow-2xl"><div className="sticky top-0 flex items-center justify-between border-b border-white/10 bg-[#111827] px-5 py-4"><h3 className="font-semibold text-white">{title}</h3><button className="rounded-lg p-2 text-slate-400 hover:bg-white/10" onClick={onClose}><X size={18}/></button></div><div className="p-5">{children}</div></div></div>; }

export default function AdminWorkspace({session,profile,onSignOut}:{session:Session;profile:Profile;onSignOut:()=>void}) {
  const [section,setSection]=useState<Section>('overview');
  const [mobileNav,setMobileNav]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState<{type:'success'|'error';text:string}|null>(null);
  const [refresh,setRefresh]=useState(0);
  const [search,setSearch]=useState('');
  const [data,setData]=useState<Row[]>([]);
  const [stats,setStats]=useState<Record<string,number>>({});
  const [modal,setModal]=useState<{kind:string;row?:Row}|null>(null);
  const [draft,setDraft]=useState<Row>({});
  const [accountResults,setAccountResults]=useState<Row[]>([]);
  const [accountQuery,setAccountQuery]=useState('');
  const [accountSearch,setAccountSearch]=useState('');
  const [releaseRows,setReleaseRows]=useState<Row[]>([]);
  const [subscriptionRows,setSubscriptionRows]=useState<Row[]>([]);
  const [reviewRows,setReviewRows]=useState<Row[]>([]);
  const [loading,setLoading]=useState(true);

  const flash=(type:'success'|'error',text:string)=>{setNotice({type,text});window.setTimeout(()=>setNotice(null),4500);};
  const rpc=async(name:string,args:Row={})=>{if(!adminSupabase)throw new Error('Supabase is not configured.');const {data,error}=await adminSupabase.rpc(name,args);if(error)throw error;return data;};
  const load=useCallback(async()=>{
    if(!adminSupabase)return;
    setLoading(true);
    try {
      if(section==='overview'){
        const tables=['profiles','subscriptions','cms_blog_posts','cms_download_releases','website_reviews','cms_submissions'];
        const results=await Promise.all(tables.map(t=>adminSupabase!.from(t).select('*',{count:'exact',head:true})));
        const next:Record<string,number>={};tables.forEach((t,i)=>next[t]=results[i].count||0);setStats(next);
      } else if(section==='content'){
        const {data,error}=await adminSupabase.from('cms_content').select('*').order('section').order('key');if(error)throw error;setData(data||[]);
      } else if(section==='blog'){
        const {data,error}=await adminSupabase.from('cms_blog_posts').select('*').order('updated_at',{ascending:false});if(error)throw error;setData(data||[]);
      } else if(section==='media'){
        const {data,error}=await adminSupabase.from('cms_media').select('*').order('created_at',{ascending:false});if(error)throw error;setData(data||[]);
      } else if(section==='releases'){
        const {data,error}=await adminSupabase.from('cms_download_releases').select('*').order('created_at',{ascending:false});if(error)throw error;setReleaseRows(data||[]);setData(data||[]);
      } else if(section==='subscriptions'){
        const rows=await rpc('admin_list_plan_subscriptions');setSubscriptionRows(rows||[]);setData(rows||[]);
      } else if(section==='reviews'){
        const rows=await rpc('admin_list_website_reviews',{p_status:'all'});setReviewRows(rows||[]);setData(rows||[]);
      } else if(section==='approvals'){
        const {data,error}=await adminSupabase.from('cms_submissions').select('*').order('submitted_at',{ascending:false});if(error)throw error;setData(data||[]);
      } else if(section==='settings'){
        const {data,error}=await adminSupabase.from('cms_settings').select('*').order('group').order('key');if(error)throw error;setData(data||[]);
      } else if(section==='admins'){
        const {data,error}=await adminSupabase.from('admin_users').select('*').order('created_at');if(error)throw error;setData(data||[]);
      } else if(section==='audit'){
        const {data,error}=await adminSupabase.from('cms_audit_logs').select('*').order('created_at',{ascending:false}).limit(200);if(error)throw error;setData(data||[]);
      } else if(section==='customers'){
        if(accountSearch.trim()){const rows=await rpc('admin_search_accounts',{p_query:accountSearch.trim()});setAccountResults(rows||[]);setData(rows||[]);}else{setAccountResults([]);setData([]);}
      }
    } catch(e){flash('error',errorText(e));}
    finally{setLoading(false);}
  },[section,refresh,accountSearch]);
  useEffect(()=>{void load();},[load]);
  const current=nav.find(n=>n.id===section)!;
  const filtered=useMemo(()=>data.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase())),[data,search]);
  const run=async(fn:()=>Promise<any>,success:string)=>{setBusy(true);try{await fn();flash('success',success);setModal(null);setRefresh(x=>x+1);}catch(e){flash('error',errorText(e));}finally{setBusy(false);}};

  const open=(kind:string,row?:Row)=>{setDraft(row?{...row}:{});setModal({kind,row});};
  const saveContent=()=>run(async()=>rpc('admin_save_content',{p_key:draft.key,p_section:draft.section||'general',p_classification:draft.classification||'ordinary',p_approval_category:draft.approval_category||'website_content',p_value:draft.value||'',p_value_type:draft.value_type||'text'}),'Content draft saved. Approval/publishing rules still apply.');
  const savePost=()=>run(async()=>rpc('admin_save_post',{p_payload:{id:draft.id||null,slug:draft.slug,title:draft.title,description:draft.description||'',author:draft.author||'TypoDocs',body:draft.body||'',cover_media_id:draft.cover_media_id||null,cover_alt:draft.cover_alt||'',canonical_url:draft.canonical_url||null,seo_title:draft.seo_title||null,seo_description:draft.seo_description||null,og_title:draft.og_title||null,og_description:draft.og_description||null,og_image:draft.og_image||null,status:draft.status||'draft'}}),'Article saved.');
  const saveRelease=()=>run(async()=>rpc('admin_save_release',{p_payload:{id:draft.id||null,version:draft.version,channel:draft.channel||'stable',title:draft.title||'',release_date:draft.release_date||null,release_notes:draft.release_notes||'',installer_url:draft.installer_url,filename:draft.filename,file_size:draft.file_size||'',sha256:draft.sha256,min_windows:draft.min_windows||'Windows 10/11 (64-bit)',format:draft.format||'.exe',is_available:Boolean(draft.is_available),is_current:Boolean(draft.is_current),status:draft.status||'draft'}}),'Release saved.');
  const moderate=(r:Row,decision:string)=>{const note=decision==='rejected'?(window.prompt('Reason for rejecting this review (at least 5 characters):')||''):'';if(decision==='rejected'&&note.trim().length<5){flash('error','A rejection reason of at least 5 characters is required.');return;}return run(async()=>rpc('admin_moderate_website_review',{p_review_id:r.id,p_decision:decision,p_note:note}),`Review ${decision}.`);};
  const reviewApproval=(r:Row,decision:string)=>{const reason=decision==='rejected'?(window.prompt('Reason for rejecting this submission (at least 5 characters):')||''):'';if(decision==='rejected'&&reason.trim().length<5){flash('error','A rejection reason of at least 5 characters is required.');return;}return run(async()=>rpc('admin_review_submission',{p_submission_id:r.id,p_decision:decision,p_reason:reason}),'Submission reviewed.');};

  const headingAction = section==='content'?<button className={primary} onClick={()=>open('content')}><Plus size={15}/> Add content key</button>
    :section==='blog'?<button className={primary} onClick={()=>open('blog')}><Plus size={15}/> New article</button>
    :section==='releases'?<button className={primary} onClick={()=>open('release')}><Plus size={15}/> Add release</button>
    :section==='media'?<button className={primary} onClick={()=>open('media')}><Plus size={15}/> Register asset</button>
    :section==='admins'?<button className={primary} onClick={()=>open('invite')}><Plus size={15}/> Invite admin</button>:null;

  return <div className="min-h-screen bg-[#080d16] text-slate-200">
    <div className="flex min-h-screen">
      <aside className={cx('fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[.07] bg-[#0b111d] transition-transform lg:static lg:translate-x-0',mobileNav?'translate-x-0':'-translate-x-full')}>
        <div className="flex h-[76px] items-center gap-3 border-b border-white/[.07] px-5"><img src="/icon-128.png" className="h-10 w-10 rounded-xl" alt=""/><div><div className="text-sm font-black tracking-[.16em] text-white">TYPODOCS</div><div className="text-[11px] text-slate-500">Control center</div></div><button className="ml-auto text-slate-400 lg:hidden" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
        <div className="px-4 py-4"><div className="rounded-xl border border-sky-400/15 bg-sky-400/[.06] p-3"><div className="flex items-center gap-2 text-xs font-semibold text-sky-200"><ShieldCheck size={14}/> Secure workspace</div><p className="mt-1 text-[11px] text-slate-500">Role: <span className="capitalize text-slate-300">{profile.role}</span></p></div></div>
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-5">{['Workspace','Website','Software','Governance'].map(group=><div key={group}><p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-600">{group}</p><div className="space-y-1">{nav.filter(n=>n.group===group).map(n=><button key={n.id} onClick={()=>{setSection(n.id);setSearch('');setMobileNav(false);}} className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition',section===n.id?'bg-sky-400/10 text-sky-200 ring-1 ring-sky-400/15':'text-slate-400 hover:bg-white/[.04] hover:text-slate-100')}><n.icon size={17}/>{n.label}{section===n.id&&<span className="ml-auto h-1.5 w-1.5 rounded-full bg-sky-300"/>}</button>)}</div></div>)}</nav>
        <div className="border-t border-white/[.07] p-4"><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-sky-400 to-blue-700 text-xs font-bold text-white">{(profile.display_name||profile.email||'A').slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-white">{profile.display_name||'Administrator'}</p><p className="truncate text-[10px] text-slate-500">{profile.email||session.user.email}</p></div><button title="Sign out" onClick={onSignOut} className="rounded-lg p-2 text-slate-500 hover:bg-white/[.06] hover:text-white"><LogOut size={16}/></button></div></div>
      </aside>
      {mobileNav&&<button aria-label="Close navigation" onClick={()=>setMobileNav(false)} className="fixed inset-0 z-40 bg-black/60 lg:hidden"/>}
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[.07] bg-[#080d16]/90 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3"><button className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden" onClick={()=>setMobileNav(true)}><Menu size={19}/></button><div><div className="text-[10px] font-semibold uppercase tracking-[.18em] text-sky-300">{current.group}</div><h1 className="mt-0.5 text-lg font-bold tracking-tight text-white">{current.label}</h1></div></div>
          <div className="flex items-center gap-2"><span className="hidden text-xs text-slate-500 md:inline">typodocs.online</span><button onClick={()=>setRefresh(x=>x+1)} className="rounded-xl border border-white/10 p-2.5 text-slate-400 hover:bg-white/5 hover:text-white" title="Refresh"><RefreshCw size={16}/></button><a href="https://www.typodocs.online" target="_blank" rel="noreferrer" className="hidden rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 sm:inline-flex">View website <ExternalLink size={13}/></a></div>
        </header>
        <div className="mx-auto max-w-[1500px] p-4 sm:p-7">
          {notice&&<div role="status" className={cx('mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm',notice.type==='success'?'border-emerald-400/20 bg-emerald-400/10 text-emerald-200':'border-rose-400/20 bg-rose-400/10 text-rose-200')}>{notice.type==='success'?<CheckCircle2 size={16}/>:<AlertCircle size={16} />}{notice.text}</div>}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm text-slate-400">{current.hint}</p><p className="mt-1 text-xs text-slate-600">Signed in as {profile.email||session.user.email}</p></div>{section!=='overview'&&<div className="flex items-center gap-2"><div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/><input className={cx(inputClass,'w-56 pl-9')} placeholder="Search this page…" value={search} onChange={e=>setSearch(e.target.value)}/></div>{headingAction}</div>}</div>
          {loading?<div className="flex items-center justify-center gap-3 py-24 text-sm text-slate-500"><Loader2 className="animate-spin" size={18}/> Loading live data…</div>:null}
          {!loading&&section==='overview'&&<Overview stats={stats} onNavigate={setSection}/>}
          {!loading&&section==='content'&&<ContentPage rows={filtered} onEdit={r=>open('content',r)}/>}
          {!loading&&section==='blog'&&<BlogPage rows={filtered} onEdit={r=>open('blog',r)} onPublish={r=>run(()=>rpc('admin_set_post_published',{p_post_id:r.id,p_publish:r.status!=='published',p_reason:'Admin console'}),'Article status updated.')}/>}
          {!loading&&section==='media'&&<MediaPage rows={filtered} onEdit={r=>open('media',r)} onStatus={r=>run(()=>rpc('admin_set_media_status',{p_id:r.id,p_status:r.status==='published'?'archived':'published'}),'Media status updated.')}/>}
          {!loading&&section==='releases'&&<ReleasePage rows={filtered} onEdit={r=>open('release',r)} onPublish={r=>run(()=>rpc('admin_publish_release',{p_release_id:r.id,p_owner_direct:profile.role==='owner',p_reason:'Admin console release publish'}),'Release published.')}/>}
          {!loading&&section==='subscriptions'&&<SubscriptionPage rows={filtered} onGrant={()=>open('grant')}/>}
          {!loading&&section==='customers'&&<CustomersPage query={accountQuery} setQuery={setAccountQuery} rows={accountResults} onSearch={()=>{setAccountSearch(accountQuery);setRefresh(x=>x+1);}} onGrant={r=>{setDraft({user_id:r.user_id,email:r.email});setModal({kind:'grant'});}}/>}
          {!loading&&section==='reviews'&&<ReviewsPage rows={filtered} onModerate={moderate}/>}
          {!loading&&section==='approvals'&&<ApprovalsPage rows={filtered} onReview={reviewApproval}/>}
          {!loading&&section==='settings'&&<SettingsPage rows={filtered} onEdit={r=>open('setting',r)}/>}
          {!loading&&section==='admins'&&<AdminsPage rows={filtered} currentUser={profile} onRole={r=>open('role',r)} onActive={r=>run(()=>rpc('admin_set_user_active',{p_user_id:r.user_id,p_active:!r.is_active,p_reason:'Admin access management'}),'Admin access updated.')}/>}
          {!loading&&section==='audit'&&<AuditPage rows={filtered}/>}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/[.06] pt-4 text-[11px] text-slate-600"><span>TypoDocs Admin Console · Private workspace</span><span>Admin actions are checked by Supabase role policies</span></div>
        </div>
      </main>
    </div>
    {modal&&<AdminModal kind={modal.kind} draft={draft} setDraft={setDraft} busy={busy} onClose={()=>setModal(null)} onSave={()=>{
      if(modal.kind==='content')return saveContent();
      if(modal.kind==='blog')return savePost();
      if(modal.kind==='release')return saveRelease();
      if(modal.kind==='setting')return run(()=>rpc('admin_update_setting',{p_key:draft.key,p_value:draft.value,p_owner_direct:profile.role==='owner',p_reason:'Admin console setting update'}),'Setting updated.');
      if(modal.kind==='invite')return run(()=>rpc('admin_invite_user',{p_email:draft.email,p_role:draft.role||'administrator',p_reason:draft.reason||'Admin invitation'}),'Admin invited. The account must already exist on the website before it can be added.');
      if(modal.kind==='role')return run(()=>rpc('admin_set_role',{p_user_id:draft.user_id,p_role:draft.role,p_reason:draft.reason||'Role updated from admin console'}),'Admin role updated.');
      if(modal.kind==='grant')return run(()=>rpc('admin_grant_pro',{p_user_id:draft.user_id,p_interval:draft.interval||'month',p_reason:draft.reason||'Manual Pro grant from admin console'}),'Pro access granted.');
      if(modal.kind==='media')return run(()=>rpc('admin_register_media',{p_path:draft.path,p_public_url:draft.public_url,p_alt_text:draft.alt_text||'',p_mime_type:draft.mime_type||'image/*',p_size_bytes:Number(draft.size_bytes)||0,p_purpose:draft.purpose||'general'}),'Media asset registered.');
    }}/>}
  </div>;
}

function Overview({stats,onNavigate}:{stats:Record<string,number>;onNavigate:(s:Section)=>void}) {
  const cards=[['Registered accounts',stats.profiles||0,Users,'customers'],['Subscriptions',stats.subscriptions||0,CircleDollarSign,'subscriptions'],['Published articles',stats.cms_blog_posts||0,BookOpen,'blog'],['Software releases',stats.cms_download_releases||0,Package,'releases'],['Website reviews',stats.website_reviews||0,MessageSquare,'reviews'],['Pending approvals',stats.cms_submissions||0,BadgeCheck,'approvals']] as const;
  return <div className="space-y-6"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cards.map(([label,value,Icon,target])=><button key={label} onClick={()=>onNavigate(target)} className="rounded-2xl border border-white/[.08] bg-[#101725] p-5 text-left transition hover:-translate-y-0.5 hover:border-sky-400/30"><div className="flex items-center justify-between"><span className="text-xs font-medium text-slate-400">{label}</span><span className="rounded-xl bg-sky-400/10 p-2.5 text-sky-300"><Icon size={18}/></span></div><div className="mt-5 text-3xl font-bold tracking-tight text-white">{value.toLocaleString()}</div><div className="mt-2 text-[11px] text-slate-600">Live database count <ArrowUpRight className="ml-1 inline" size={12}/></div></button>)}</div><div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]"><Panel><PanelHead title="Product operations" sub="Website and desktop release management"/><div className="grid gap-3 p-5 sm:grid-cols-2">{[{title:'Website CMS',text:'Edit website copy, articles, media and search settings.',icon:Globe2,to:'content' as Section},{title:'Desktop releases',text:'Manage installer versions, checksums and release notes.',icon:Laptop,to:'releases' as Section},{title:'Pro subscriptions',text:'Search customers and manage verified Pro access.',icon:CircleDollarSign,to:'subscriptions' as Section},{title:'Governance',text:'Review approvals, admin roles and audit history.',icon:ShieldCheck,to:'approvals' as Section}].map(x=><button key={x.title} onClick={()=>onNavigate(x.to)} className="flex gap-3 rounded-xl border border-white/[.07] bg-white/[.02] p-4 text-left hover:bg-white/[.05]"><x.icon className="mt-0.5 text-sky-300" size={18}/><span><b className="block text-sm text-slate-200">{x.title}</b><span className="mt-1 block text-xs leading-5 text-slate-500">{x.text}</span></span></button>)}</div></Panel><Panel><PanelHead title="Desktop app visibility" sub="Offline-first privacy model"/><div className="p-5"><div className="flex items-center gap-2 text-sm font-semibold text-emerald-300"><ShieldCheck size={17}/> Local-first by design</div><p className="mt-3 text-sm leading-6 text-slate-400">TypoDocs desktop documents remain on users’ computers. This console does not invent device, session or usage metrics. Release and entitlement records are managed here; live telemetry requires a separately approved privacy design.</p><div className="mt-4 rounded-xl border border-white/[.07] bg-white/[.025] p-3 text-xs text-slate-500">Website account and subscription records are available from the connected Supabase database.</div></div></Panel></div></div>;
}
function ContentPage({rows,onEdit}:{rows:Row[];onEdit:(r:Row)=>void}) { return <Panel><PanelHead title="Website content" sub="Key/value CMS records. Changes are saved as versioned drafts; publishing follows approval policy."/><Table rows={rows} columns={[{key:'key',label:'Content key',render:r=><span className="font-mono text-xs text-sky-200">{r.key}</span>},{key:'section',label:'Section'},{key:'value_type',label:'Type'},{key:'status',label:'Status',render:r=><Status value={r.status}/>},{key:'updated_at',label:'Updated',render:r=>date(r.updated_at)},{key:'action',label:'',render:r=><button className={secondary} onClick={()=>onEdit(r)}><Pencil size={13}/> Edit</button>}]}/></Panel>; }
function BlogPage({rows,onEdit,onPublish}:{rows:Row[];onEdit:(r:Row)=>void;onPublish:(r:Row)=>void}) { return <Panel><PanelHead title="Blog & articles" sub="Create drafts with slug, article body, canonical URL and social metadata."/><Table rows={rows} columns={[{key:'title',label:'Article',render:r=><div><b className="text-slate-200">{r.title}</b><p className="text-xs text-slate-600">/{r.slug}</p></div>},{key:'status',label:'Status',render:r=><Status value={r.status}/>},{key:'updated_at',label:'Updated',render:r=>date(r.updated_at)},{key:'actions',label:'Actions',render:r=><div className="flex gap-2"><button className={secondary} onClick={()=>onEdit(r)}><Pencil size={13}/> Edit</button><button className={secondary} onClick={()=>onPublish(r)}>{r.status==='published'?'Unpublish':'Publish'}</button></div>}]}/></Panel>; }
function MediaPage({rows,onEdit,onStatus}:{rows:Row[];onEdit:(r:Row)=>void;onStatus:(r:Row)=>void}) { return <Panel><PanelHead title="Media library" sub="Register public assets and manage their publication status."/><Table rows={rows} columns={[{key:'path',label:'Asset',render:r=><div className="flex items-center gap-3">{r.public_url&&<img src={r.public_url} className="h-9 w-12 rounded object-cover" alt=""/>}<span className="font-mono text-xs">{r.path}</span></div>},{key:'purpose',label:'Purpose'},{key:'mime_type',label:'Type'},{key:'status',label:'Status',render:r=><Status value={r.status}/>},{key:'actions',label:'Actions',render:r=><div className="flex gap-2"><button className={secondary} onClick={()=>onEdit(r)}>Details</button><button className={secondary} onClick={()=>onStatus(r)}>{r.status==='published'?'Archive':'Publish'}</button></div>}]}/></Panel>; }
function ReleasePage({rows,onEdit,onPublish}:{rows:Row[];onEdit:(r:Row)=>void;onPublish:(r:Row)=>void}) { return <Panel><PanelHead title="Software releases" sub="Manage Windows installers, release channels, SHA-256 checksums and publication."/><Table rows={rows} columns={[{key:'version',label:'Version',render:r=><b className="font-mono text-sky-200">v{r.version}</b>},{key:'channel',label:'Channel'},{key:'filename',label:'Installer'},{key:'status',label:'Status',render:r=><Status value={r.status}/>},{key:'is_current',label:'Current',render:r=>r.is_current?'Yes':'—'},{key:'actions',label:'Actions',render:r=><div className="flex gap-2"><button className={secondary} onClick={()=>onEdit(r)}>Edit</button><button className={secondary} onClick={()=>onPublish(r)}>Publish</button></div>}]}/></Panel>; }
function SubscriptionPage({rows,onGrant}:{rows:Row[];onGrant:()=>void}) { return <Panel><PanelHead title="Subscriptions & Pro access" sub="Server-validated subscription records. Manual grants are audited." action={<button className={primary} onClick={onGrant}><Plus size={14}/> Grant Pro</button>}/><Table rows={rows} columns={[{key:'email',label:'Customer'},{key:'plan_key',label:'Plan',render:r=><span className="uppercase font-semibold">{r.plan_key}</span>},{key:'status',label:'Status',render:r=><Status value={r.status}/>},{key:'provider',label:'Provider'},{key:'billing_interval',label:'Interval'},{key:'current_period_end',label:'Expires',render:r=>date(r.current_period_end)}]}/></Panel>; }
function CustomersPage({query,setQuery,rows,onSearch,onGrant}:{query:string;setQuery:(v:string)=>void;rows:Row[];onSearch:()=>void;onGrant:(r:Row)=>void}) { return <Panel><PanelHead title="Customers & accounts" sub="Search registered TypoDocs website accounts by email or display name."/><div className="flex gap-2 border-b border-white/[.07] p-4"><input className={inputClass} placeholder="Search email or customer name…" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&onSearch()}/><button className={primary} onClick={onSearch}><Search size={15}/> Search</button></div><Table rows={rows} columns={[{key:'email',label:'Email'},{key:'display_name',label:'Name'},{key:'created_at',label:'Joined',render:r=>date(r.created_at)},{key:'actions',label:'Actions',render:r=><button className={secondary} onClick={()=>onGrant(r)}>Grant Pro</button>}]}/></Panel>; }
function ReviewsPage({rows,onModerate}:{rows:Row[];onModerate:(r:Row,d:string)=>void}) { return <Panel><PanelHead title="Website reviews" sub="Moderate reviews submitted through the public website."/><Table rows={rows} columns={[{key:'display_name',label:'Reviewer'},{key:'review_text',label:'Review',render:r=><span className="line-clamp-2">{r.review_text}</span>},{key:'rating',label:'Rating',render:r=>`${r.rating}/5`},{key:'status',label:'Status',render:r=><Status value={r.status}/>},{key:'created_at',label:'Received',render:r=>date(r.created_at)},{key:'actions',label:'Moderation',render:r=><div className="flex gap-2"><button className={secondary} disabled={r.status!=='pending'} onClick={()=>onModerate(r,'approved')}>Approve</button><button className={danger} disabled={r.status!=='pending'} onClick={()=>onModerate(r,'rejected')}>Reject</button></div>}]}/></Panel>; }
function ApprovalsPage({rows,onReview}:{rows:Row[];onReview:(r:Row,d:string)=>void}) { return <Panel><PanelHead title="Approval queue" sub="Review submitted CMS, release and settings changes. Server-side policy prevents self-approval where required."/><Table rows={rows} columns={[{key:'title',label:'Submission'},{key:'entity_type',label:'Type'},{key:'category',label:'Category'},{key:'submitted_by_email',label:'Submitted by'},{key:'status',label:'Status',render:r=><Status value={r.status}/>},{key:'submitted_at',label:'Submitted',render:r=>date(r.submitted_at)},{key:'actions',label:'Decision',render:r=><div className="flex gap-2"><button className={secondary} onClick={()=>onReview(r,'approved')}>Approve</button><button className={danger} onClick={()=>onReview(r,'rejected')}>Reject</button></div>}]}/></Panel>; }
function SettingsPage({rows,onEdit}:{rows:Row[];onEdit:(r:Row)=>void}) { return <Panel><PanelHead title="Site settings & SEO" sub="Manage public settings, analytics IDs, SEO defaults and branding. Secret values are never exposed here."/><Table rows={rows} columns={[{key:'key',label:'Setting key',render:r=><span className="font-mono text-xs text-sky-200">{r.key}</span>},{key:'label',label:'Setting'},{key:'group',label:'Group'},{key:'value_type',label:'Type'},{key:'restricted',label:'Restricted',render:r=>r.restricted?'Yes':'No'},{key:'actions',label:'',render:r=><button className={secondary} disabled={r.is_secret} onClick={()=>onEdit(r)}><Pencil size={13}/> Edit</button>}]}/></Panel>; }
function AdminsPage({rows,currentUser,onRole,onActive}:{rows:Row[];currentUser:Profile;onRole:(r:Row)=>void;onActive:(r:Row)=>void}) { return <Panel><PanelHead title="Admin team" sub="Only authorized administrators can enter this console. Role changes are server-validated."/><Table rows={rows} columns={[{key:'email',label:'Administrator'},{key:'display_name',label:'Name'},{key:'role',label:'Role',render:r=><Status value={r.role}/>},{key:'is_active',label:'Access',render:r=><Status value={r.is_active?'active':'inactive'}/>},{key:'actions',label:'Actions',render:r=><div className="flex gap-2"><button className={secondary} disabled={r.user_id===currentUser.user_id} onClick={()=>onRole(r)}>Change role</button><button className={r.is_active?danger:secondary} disabled={r.user_id===currentUser.user_id} onClick={()=>onActive(r)}>{r.is_active?'Deactivate':'Activate'}</button></div>}]}/></Panel>; }
function AuditPage({rows}:{rows:Row[]}) { return <Panel><PanelHead title="Immutable audit history" sub="Latest 200 recorded CMS and administrator actions. Audit records are read-only."/><Table rows={rows} columns={[{key:'created_at',label:'Time',render:r=>date(r.created_at)},{key:'actor_email',label:'Actor'},{key:'action',label:'Action',render:r=><span className="font-mono text-xs text-sky-200">{r.action}</span>},{key:'entity_type',label:'Entity'},{key:'entity_key',label:'Reference'},{key:'decision',label:'Decision'},{key:'reason',label:'Reason'}]}/></Panel>; }

function AdminModal({kind,draft,setDraft,busy,onClose,onSave}:{kind:string;draft:Row;setDraft:(v:Row)=>void;busy:boolean;onClose:()=>void;onSave:()=>void}) {
  const field=(key:string,label:string,type='text',opts?:string[])=> <Field key={key} label={label}>{opts?<select className={inputClass} value={draft[key]||opts[0]} onChange={e=>setDraft({...draft,[key]:e.target.value})}>{opts.map(o=><option key={o} value={o}>{o}</option>)}</select>:type==='textarea'?<textarea className={cx(inputClass,'min-h-28')} value={draft[key]||''} onChange={e=>setDraft({...draft,[key]:e.target.value})}/>:<input className={inputClass} type={type} value={draft[key]??''} onChange={e=>setDraft({...draft,[key]:e.target.value})}/>}</Field>;
  const forms:Record<string,React.ReactNode>={
    content:<div className="grid gap-4 sm:grid-cols-2">{field('key','Unique content key')}{field('section','Section')}{field('classification','Classification','text',['ordinary','restricted'])}{field('approval_category','Approval category')}{field('value_type','Value type','text',['text','html','json','url'])}<div className="sm:col-span-2">{field('value','Content value','textarea')}</div></div>,
    blog:<div className="grid gap-4 sm:grid-cols-2">{field('title','Article title')}{field('slug','URL slug')}{field('author','Author')}{field('canonical_url','Canonical URL','url')}<div className="sm:col-span-2">{field('description','Meta description','textarea')}{field('body','Article body (Markdown/HTML)','textarea')}</div>{field('seo_title','SEO title')}{field('seo_description','SEO description','textarea')}{field('og_image','Social image URL','url')}{field('status','Status','text',['draft','submitted','in_review','approved','published','archived'])}</div>,
    release:<div className="grid gap-4 sm:grid-cols-2">{field('version','Version (e.g. 0.1.6)')}{field('channel','Channel','text',['stable','beta','legacy'])}{field('title','Release title')}{field('release_date','Release date','date')}{field('installer_url','Public installer URL','url')}{field('filename','Installer filename')}{field('file_size','File size')}{field('format','Installer format','text',['.exe','.msi','.msix','.zip'])}{field('sha256','SHA-256 checksum')}{field('min_windows','Minimum Windows version')}<div className="sm:col-span-2">{field('release_notes','Release notes','textarea')}</div></div>,
    media:<div className="grid gap-4 sm:grid-cols-2">{field('path','Storage path / asset key')}{field('public_url','Public URL','url')}{field('alt_text','Alt text')}{field('mime_type','MIME type')}{field('size_bytes','Size in bytes','number')}{field('purpose','Purpose','text',['logo','favicon','banner','feature','screenshot','blog-cover','general'])}</div>,
    setting:<div className="space-y-4">{field('key','Setting key')}{field('value','Value','textarea')}<p className="text-xs text-amber-300">Restricted settings require owner privileges and may require approval. Secret settings are not editable in this panel.</p></div>,
    invite:<div className="space-y-4">{field('email','Google account email','email')}{field('role','Role','text',['administrator','editor','contributor','reviewer'])}{field('reason','Reason')}</div>,
    role:<div className="space-y-4">{field('email','Account email')}{field('role','New role','text',['owner','administrator','editor','contributor','reviewer'])}{field('reason','Reason')}</div>,
    grant:<div className="space-y-4">{field('email','Customer email')}{field('user_id','Customer user ID')}{field('interval','Grant duration','text',['month','year'])}{field('reason','Reason')}</div>,
  };
  return <Modal title={{content:'Edit website content',blog:'Article editor',release:'Software release',media:'Register media asset',setting:'Update site setting',invite:'Invite administrator',role:'Change administrator role',grant:'Grant TypoDocs Pro'}[kind]||'Edit record'} onClose={onClose}><div className="space-y-5">{forms[kind]||<p className="text-sm text-slate-400">No editor available for this record.</p>}<div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button className={secondary} onClick={onClose}>Cancel</button><button className={primary} disabled={busy} onClick={onSave}>{busy?<Loader2 size={15} className="animate-spin"/>:<Check size={15}/>} Save changes</button></div></div></Modal>;
}
