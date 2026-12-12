// import {Check,LockKeyhole,Palette,ShieldCheck,UserRound} from 'lucide-react';import {Heading} from '../components/Page';import {useApp} from '../context/AppContext';
// export default function Settings(){const {role,setRole,user}=useApp();return <><Heading eyebrow="SETTINGS" title="Tune your workspace." copy="A small set of controls for identity, presenter mode, and trust signals."/><div className="grid gap-5 lg:grid-cols-2"><section className="card p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><UserRound size={18}/></div><div><h2 className="font-black">Account</h2><p className="text-xs text-slate-500">Current demo identity and role.</p></div></div><div className="mt-5 space-y-4"><label className="block text-xs font-bold text-slate-600">Display name<input className="input mt-1" value={user.name} readOnly/></label><label className="block text-xs font-bold text-slate-600">Email<input className="input mt-1" value={user.email} readOnly/></label></div></section><section className="card p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-amber-50 p-3 text-amber-700"><Palette size={18}/></div><div><h2 className="font-black">Presenter mode</h2><p className="text-xs text-slate-500">Switch perspective without losing your place.</p></div></div><div className="mt-5 grid gap-2"><button onClick={()=>setRole('Client')} className={`flex items-center justify-between rounded-xl border p-4 text-left ${role==='Client'?'border-emerald-300 bg-emerald-50':'border-slate-200'}`}><span><b className="block">Client view</b><small className="text-slate-500">Post, compare, and award</small></span>{role==='Client'&&<Check size={17} className="text-emerald-700"/>}</button><button onClick={()=>setRole('Developer')} className={`flex items-center justify-between rounded-xl border p-4 text-left ${role==='Developer'?'border-emerald-300 bg-emerald-50':'border-slate-200'}`}><span><b className="block">Developer view</b><small className="text-slate-500">Discover, bid, and deliver</small></span>{role==='Developer'&&<Check size={17} className="text-emerald-700"/>}</button></div></section><section className="card p-6 lg:col-span-2"><div className="flex items-center gap-3"><div className="rounded-xl bg-blue-50 p-3 text-blue-700"><ShieldCheck size={18}/></div><div><h2 className="font-black">Trust & explainability</h2><p className="text-xs text-slate-500">Signals surfaced by the SkillSync AI concept.</p></div></div><div className="mt-5 grid gap-3 md:grid-cols-3"><div className="rounded-xl bg-slate-50 p-4 text-sm"><LockKeyhole size={16} className="mb-2 text-emerald-700"/><b>Eligibility first</b><p className="mt-1 text-xs text-slate-500">Eligibility is checked before recommendations surface.</p></div><div className="rounded-xl bg-slate-50 p-4 text-sm"><ShieldCheck size={16} className="mb-2 text-emerald-700"/><b>Explainable match</b><p className="mt-1 text-xs text-slate-500">Scores expose skills, experience, portfolio, and proposal signals.</p></div><div className="rounded-xl bg-slate-50 p-4 text-sm"><Check size={16} className="mb-2 text-emerald-700"/><b>Quality flags</b><p className="mt-1 text-xs text-slate-500">Duplicate, spam, and low-quality proposal flags remain inspectable.</p></div></div></section></div></>}

import {
  Check,
  LockKeyhole,
  Palette,
  ShieldCheck,
  UserRound
} from 'lucide-react';

import { Heading } from '../components/Page';
import { useApp } from '../context/AppContext';

export default function Settings() {
  const { role, setRole, user, setUserId } = useApp();

  const switchPresenterMode = (selectedRole) => {
    if (selectedRole === 'Client') {
      setRole('Client');
      setUserId('client-1');
    } else {
      setRole('Developer');
      setUserId('dev-1');
    }
  };

  return (
    <>
      <Heading
        eyebrow="SETTINGS"
        title="Tune your workspace."
        copy="A small set of controls for identity, presenter mode, and trust signals."
      />

      <div className="grid gap-5 lg:grid-cols-2">

        {/* Account information */}
        <section className="card p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <UserRound size={18} />
            </div>

            <div>
              <h2 className="font-black">Account</h2>
              <p className="text-xs text-slate-500">
                Current demo identity and role.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <label className="block text-xs font-bold text-slate-600">
              Display name
              <input
                className="input mt-1"
                value={user?.name || ''}
                readOnly
              />
            </label>

            <label className="block text-xs font-bold text-slate-600">
              Email
              <input
                className="input mt-1"
                value={user?.email || ''}
                readOnly
              />
            </label>
          </div>
        </section>

        {/* Presenter mode */}
        <section className="card p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <Palette size={18} />
            </div>

            <div>
              <h2 className="font-black">Presenter mode</h2>
              <p className="text-xs text-slate-500">
                Switch between demo Client and Developer accounts.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-2">

            <button
              onClick={() => switchPresenterMode('Client')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left ${
                role === 'Client'
                  ? 'border-emerald-300 bg-emerald-50'
                  : 'border-slate-200'
              }`}
            >
              <span>
                <b className="block">Client view</b>
                <small className="text-slate-500">
                  Maya Chen — Post, compare, and award
                </small>
              </span>

              {role === 'Client' && (
                <Check size={17} className="text-emerald-700" />
              )}
            </button>

            <button
              onClick={() => switchPresenterMode('Developer')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left ${
                role === 'Developer'
                  ? 'border-emerald-300 bg-emerald-50'
                  : 'border-slate-200'
              }`}
            >
              <span>
                <b className="block">Developer view</b>
                <small className="text-slate-500">
                  Nadia Okafor — Discover, bid, and deliver
                </small>
              </span>

              {role === 'Developer' && (
                <Check size={17} className="text-emerald-700" />
              )}
            </button>

          </div>
        </section>

        {/* Trust section */}
        <section className="card p-6 lg:col-span-2">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <ShieldCheck size={18} />
            </div>

            <div>
              <h2 className="font-black">Trust & explainability</h2>
              <p className="text-xs text-slate-500">
                Signals surfaced by the SkillSync AI concept.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <LockKeyhole size={16} className="mb-2 text-emerald-700" />
              <b>Eligibility first</b>
              <p className="mt-1 text-xs text-slate-500">
                Eligibility is checked before recommendations surface.
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <ShieldCheck size={16} className="mb-2 text-emerald-700" />
              <b>Explainable match</b>
              <p className="mt-1 text-xs text-slate-500">
                Scores expose skills, experience, portfolio, and proposal signals.
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <Check size={16} className="mb-2 text-emerald-700" />
              <b>Quality flags</b>
              <p className="mt-1 text-xs text-slate-500">
                Duplicate, spam, and low-quality proposal flags remain inspectable.
              </p>
            </div>
          </div>
        </section>

      </div>
    </>
  );
}
