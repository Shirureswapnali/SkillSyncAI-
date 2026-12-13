// // import {useQuery} from '@tanstack/react-query';import {Link} from 'react-router-dom';import {Activity,FileCheck2,FolderKanban,Gauge,Plus,ShieldCheck,TrendingUp} from 'lucide-react';import {Heading,ProjectLink} from '../components/Page';import {getDashboard} from '../lib/mockApi';import {useApp} from '../context/AppContext';import {LineChart,Line,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from 'recharts';
// // const Stat=({label,value,delta,Icon})=><div className="card p-5"><div className="flex items-center justify-between"><span className="text-xs font-bold text-slate-500">{label}</span><div className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Icon size={16}/></div></div><div className="mt-4 text-2xl font-black">{value}</div><div className="mt-1 text-xs font-semibold text-emerald-700">{delta}</div></div>;
// // export default function Dashboard(){const {role}=useApp();const {data}=useQuery({queryKey:['dashboard',role],queryFn:()=>getDashboard(role)});const d=data||{stats:{},chartData:[],recentProjects:[],activity:[]};return <><Heading eyebrow={`${role.toUpperCase()} CONTROL CENTER`} title={role==='Client'?'Make the next build count.':'Find work worth your craft.'} copy={role==='Client'?'A clear view of every project, signal, and decision in motion.':'Discover projects where your experience creates an unfair advantage.'} action={<Link className="btn btn-primary" to="/projects"><Plus size={16}/>{role==='Client'?'Post a project':'Explore projects'}</Link>}/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label={role==='Client'?'Active projects':'Eligible projects'} value={d.stats.activeProjects??d.stats.eligibleProjects??6} delta="+2 this month" Icon={FolderKanban}/><Stat label={role==='Client'?'Total proposals':'Open proposals'} value={d.stats.totalBids??d.stats.openBids??24} delta="Needs attention" Icon={FileCheck2}/><Stat label={role==='Client'?'Avg. match quality':'Avg. relevance'} value={`${d.stats.averageMatch??d.stats.averageRelevance??87}%`} delta="Above workspace avg." Icon={Gauge}/><Stat label={role==='Client'?'Decisions made':'Win rate'} value={role==='Client'?(d.stats.decisionsMade??12):`${d.stats.winRate??31}%`} delta="+8.2% this quarter" Icon={ShieldCheck}/></div><div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]"><div className="card p-5"><div className="mb-4 flex items-center justify-between"><div><div className="text-[10px] font-black tracking-[.15em] text-slate-400">MOMENTUM</div><h2 className="mt-1 text-lg font-black">{role==='Client'?'Project activity':'Proposal activity'}</h2></div><span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">Last 30 days</span></div><div className="h-64"><ResponsiveContainer><LineChart data={d.chartData}><CartesianGrid strokeDasharray="3 3" stroke="#e8e4da"/><XAxis dataKey="name" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip/><Line type="monotone" dataKey="value" stroke="#16805f" strokeWidth={3} dot={{r:3}}/></LineChart></ResponsiveContainer></div></div><div className="card p-5"><div className="mb-4 flex items-center justify-between"><div><div className="text-[10px] font-black tracking-[.15em] text-slate-400">SIGNAL LOG</div><h2 className="mt-1 text-lg font-black">Recent activity</h2></div><TrendingUp size={17} className="text-emerald-600"/></div><div className="space-y-3">{d.activity.slice(0,5).map((x,i)=><div key={i} className="flex gap-3 rounded-xl bg-slate-50 p-3"><div className="mt-0.5 rounded-lg bg-emerald-100 p-2 text-emerald-700"><Activity size={14}/></div><div className="text-xs font-semibold leading-5 text-slate-700">{x}<div className="font-normal text-slate-400">{i+1}h ago</div></div></div>)}</div></div></div><div className="mt-8"><div className="mb-3 flex items-center justify-between"><div><div className="text-[10px] font-black tracking-[.15em] text-slate-400">IN MOTION</div><h2 className="mt-1 text-xl font-black">{role==='Client'?'Projects needing a decision':'Projects with a strong fit'}</h2></div><Link to="/projects" className="text-xs font-bold text-emerald-700">View all →</Link></div><div className="grid gap-3 lg:grid-cols-2">{d.recentProjects.map(p=><ProjectLink key={p.id} project={p}/>)}</div></div></>}

// import { useQuery } from '@tanstack/react-query';
// import { Link } from 'react-router-dom';
// import {
//   Activity,
//   FileCheck2,
//   FolderKanban,
//   Gauge,
//   Plus,
//   ShieldCheck,
//   TrendingUp,
//   BriefcaseBusiness,
//   Target,
//   Award,
//   Clock
// } from 'lucide-react';

// import { Heading, ProjectLink } from '../components/Page';
// import { api } from '../lib/api';
// import { useApp } from '../context/AppContext';

// import {
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   CartesianGrid
// } from 'recharts';

// const Stat = ({ label, value, delta, Icon }) => (
//   <div className="card p-5">
//     <div className="flex items-center justify-between">
//       <span className="text-xs font-bold text-slate-500">
//         {label}
//       </span>

//       <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
//         <Icon size={16} />
//       </div>
//     </div>

//     <div className="mt-4 text-2xl font-black">
//       {value}
//     </div>

//     <div className="mt-1 text-xs font-semibold text-emerald-700">
//       {delta}
//     </div>
//   </div>
// );

// function ClientDashboard({ d }) {
//   return (
//     <>
//       <Heading
//         eyebrow="CLIENT CONTROL CENTER"
//         title="Make the next build count."
//         copy="Manage your projects, review developer proposals, and make confident hiring decisions."
//         action={
//           <Link className="btn btn-primary" to="/projects">
//             <Plus size={16} />
//             Post a project
//           </Link>
//         }
//       />

//       {/* Client statistics */}
//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         <Stat
//           label="Active projects"
//           value={d.stats.activeProjects ?? 0}
//           delta="Projects accepting proposals"
//           Icon={FolderKanban}
//         />

//         <Stat
//           label="Proposals received"
//           value={d.stats.totalBids ?? 0}
//           delta="Across your projects"
//           Icon={FileCheck2}
//         />

//         <Stat
//           label="Average match quality"
//           value={`${d.stats.averageMatch ?? 0}%`}
//           delta="Developer matching score"
//           Icon={Gauge}
//         />

//         <Stat
//           label="Decisions made"
//           value={d.stats.decisionsMade ?? 0}
//           delta="Hiring decisions"
//           Icon={ShieldCheck}
//         />
//       </div>

//       {/* Client quick actions */}
//       <div className="mt-6 grid gap-4 md:grid-cols-3">
//         <Link
//           to="/projects"
//           className="card p-5 transition hover:-translate-y-1"
//         >
//           <FolderKanban className="mb-3 text-emerald-700" size={24} />
//           <h3 className="font-black">Manage projects</h3>
//           <p className="mt-2 text-sm text-slate-500">
//             View your posted projects and track their progress.
//           </p>
//         </Link>

//         <Link
//           to="/developers"
//           className="card p-5 transition hover:-translate-y-1"
//         >
//           <Target className="mb-3 text-emerald-700" size={24} />
//           <h3 className="font-black">Find developers</h3>
//           <p className="mt-2 text-sm text-slate-500">
//             Discover developers whose skills match your requirements.
//           </p>
//         </Link>

//         <Link
//           to="/reviews"
//           className="card p-5 transition hover:-translate-y-1"
//         >
//           <Award className="mb-3 text-emerald-700" size={24} />
//           <h3 className="font-black">Review work</h3>
//           <p className="mt-2 text-sm text-slate-500">
//             Review completed work and manage feedback.
//           </p>
//         </Link>
//       </div>

//       {/* Client projects */}
//       <div className="mt-8">
//         <div className="mb-3 flex items-center justify-between">
//           <div>
//             <div className="text-[10px] font-black tracking-[.15em] text-slate-400">
//               YOUR WORKSPACE
//             </div>
//             <h2 className="mt-1 text-xl font-black">
//               Your recent projects
//             </h2>
//           </div>

//           <Link to="/projects" className="text-xs font-bold text-emerald-700">
//             View all →
//           </Link>
//         </div>

//         <div className="grid gap-3 lg:grid-cols-2">
//           {d.recentProjects.length > 0 ? (
//             d.recentProjects.map(p => (
//               <ProjectLink key={p.id} project={p} />
//             ))
//           ) : (
//             <div className="card p-6 text-sm text-slate-500">
//               You haven't posted any projects yet.
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Client activity */}
//       <div className="card mt-6 p-5">
//         <div className="mb-4 flex items-center gap-2">
//           <Activity size={18} className="text-emerald-600" />
//           <h2 className="text-lg font-black">
//             Project activity
//           </h2>
//         </div>

//         <div className="space-y-3">
//           {d.activity.slice(0, 5).map((item, i) => (
//             <div
//               key={i}
//               className="flex gap-3 rounded-xl bg-slate-50 p-3"
//             >
//               <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
//                 <FileCheck2 size={15} />
//               </div>

//               <p className="text-sm font-semibold text-slate-700">
//                 {item}
//               </p>
//             </div>
//           ))}
//         </div>
//       </div>
//     </>
//   );
// }

// function DeveloperDashboard({ d }) {
//   return (
//     <>
//       <Heading
//         eyebrow="DEVELOPER WORKSPACE"
//         title="Find work worth your craft."
//         copy="Discover relevant opportunities, manage your proposals, and grow your freelance career."
//         action={
//           <Link className="btn btn-primary" to="/projects">
//             <BriefcaseBusiness size={16} />
//             Find work
//           </Link>
//         }
//       />

//       {/* Developer statistics */}
//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         <Stat
//           label="Available projects"
//           value={d.stats.eligibleProjects ?? 0}
//           delta="Currently open projects"
//           Icon={FolderKanban}
//         />

//         <Stat
//           label="My proposals"
//           value={d.stats.openBids ?? 0}
//           delta="Proposals submitted"
//           Icon={FileCheck2}
//         />

//         <Stat
//           label="Average relevance"
//           value={`${d.stats.averageRelevance ?? 0}%`}
//           delta="Skill matching score"
//           Icon={Gauge}
//         />

//         <Stat
//           label="Win rate"
//           value={`${d.stats.winRate ?? 0}%`}
//           delta="Proposal success rate"
//           Icon={Award}
//         />
//       </div>

//       {/* Developer quick actions */}
//       <div className="mt-6 grid gap-4 md:grid-cols-3">
//         <Link
//           to="/projects"
//           className="card p-5 transition hover:-translate-y-1"
//         >
//           <BriefcaseBusiness className="mb-3 text-emerald-700" size={24} />
//           <h3 className="font-black">Explore projects</h3>
//           <p className="mt-2 text-sm text-slate-500">
//             Browse opportunities that match your technical skills.
//           </p>
//         </Link>

//         <Link
//           to="/bids"
//           className="card p-5 transition hover:-translate-y-1"
//         >
//           <FileCheck2 className="mb-3 text-emerald-700" size={24} />
//           <h3 className="font-black">My proposals</h3>
//           <p className="mt-2 text-sm text-slate-500">
//             Track your submitted proposals and their status.
//           </p>
//         </Link>

//         <Link
//           to="/reviews"
//           className="card p-5 transition hover:-translate-y-1"
//         >
//           <Award className="mb-3 text-emerald-700" size={24} />
//           <h3 className="font-black">My reputation</h3>
//           <p className="mt-2 text-sm text-slate-500">
//             Check your reviews and professional performance.
//           </p>
//         </Link>
//       </div>

//       {/* Developer opportunities */}
//       <div className="mt-8">
//         <div className="mb-3 flex items-center justify-between">
//           <div>
//             <div className="text-[10px] font-black tracking-[.15em] text-slate-400">
//               RECOMMENDED OPPORTUNITIES
//             </div>
//             <h2 className="mt-1 text-xl font-black">
//               Projects you can apply for
//             </h2>
//           </div>

//           <Link to="/projects" className="text-xs font-bold text-emerald-700">
//             Explore all →
//           </Link>
//         </div>

//         <div className="grid gap-3 lg:grid-cols-2">
//           {d.recentProjects.length > 0 ? (
//             d.recentProjects.map(p => (
//               <ProjectLink key={p.id} project={p} />
//             ))
//           ) : (
//             <div className="card p-6 text-sm text-slate-500">
//               No open projects are available right now.
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Developer activity */}
//       <div className="card mt-6 p-5">
//         <div className="mb-4 flex items-center gap-2">
//           <Clock size={18} className="text-emerald-600" />
//           <h2 className="text-lg font-black">
//             Marketplace updates
//           </h2>
//         </div>

//         <div className="space-y-3">
//           {d.activity.slice(0, 5).map((item, i) => (
//             <div
//               key={i}
//               className="flex gap-3 rounded-xl bg-slate-50 p-3"
//             >
//               <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
//                 <Activity size={15} />
//               </div>

//               <p className="text-sm font-semibold text-slate-700">
//                 {item}
//               </p>
//             </div>
//           ))}
//         </div>
//       </div>
//     </>
//   );
// }

// export default function Dashboard() {
//   const { role } = useApp();
// const { data, isLoading, isError } = useQuery({
//   queryKey: ['dashboard', role],
//   queryFn: async () => {
//     const response = await api.get('/dashboard');
//     return response.data;
//   }
// });
//   if (isLoading) {
//     return (
//       <div className="card p-8 text-center text-slate-500">
//         Loading your dashboard...
//       </div>
//     );
//   }

//   if (isError) {
//     return (
//       <div className="card p-8 text-center text-red-600">
//         Unable to load dashboard data. Please try again.
//       </div>
//     );
//   }

//   const d = {
//     stats: {},
//     chartData: [],
//     recentProjects: [],
//     activity: [],
//     ...data
//   };

//   return role === 'Client' ? (
//     <ClientDashboard d={d} />
//   ) : (
//     <DeveloperDashboard d={d} />
//   );
// }




import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import {
  Activity,
  FileCheck2,
  FolderKanban,
  Gauge,
  Plus,
  ShieldCheck,
  TrendingUp,
  BriefcaseBusiness,
  Target,
  Award,
  Clock
} from 'lucide-react';

import { Heading, ProjectLink } from '../components/Page';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';


const Stat = ({ label, value, delta, Icon }) => (
  <div className="card p-5">
    <div className="flex items-center justify-between">
      <span className="text-xs font-bold text-slate-500">
        {label}
      </span>

      <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
        <Icon size={16} />
      </div>
    </div>

    <div className="mt-4 text-2xl font-black">
      {value}
    </div>

    <div className="mt-1 text-xs font-semibold text-emerald-700">
      {delta}
    </div>
  </div>
);


// CLIENT DASHBOARD
function ClientDashboard({ d }) {
  return (
    <>
      <Heading
        eyebrow="CLIENT CONTROL CENTER"
        title="Make the next build count."
        copy="Manage your projects, review developer proposals, and make confident hiring decisions."
        action={
          <Link className="btn btn-primary" to="/projects">
            <Plus size={16} />
            Post a project
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Active projects"
          value={d.stats.activeProjects ?? 0}
          delta="Projects accepting proposals"
          Icon={FolderKanban}
        />

        <Stat
          label="Proposals received"
          value={d.stats.totalBids ?? 0}
          delta="Across your projects"
          Icon={FileCheck2}
        />

        <Stat
          label="Average match quality"
          value={`${d.stats.averageMatch ?? 0}%`}
          delta="Developer matching score"
          Icon={Gauge}
        />

        <Stat
          label="Decisions made"
          value={d.stats.decisionsMade ?? 0}
          delta="Hiring decisions"
          Icon={ShieldCheck}
        />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Link
          to="/projects"
          className="card p-5 transition hover:-translate-y-1"
        >
          <FolderKanban className="mb-3 text-emerald-700" size={24} />
          <h3 className="font-black">Manage projects</h3>
          <p className="mt-2 text-sm text-slate-500">
            View your posted projects and track their progress.
          </p>
        </Link>

        <Link
          to="/developers"
          className="card p-5 transition hover:-translate-y-1"
        >
          <Target className="mb-3 text-emerald-700" size={24} />
          <h3 className="font-black">Find developers</h3>
          <p className="mt-2 text-sm text-slate-500">
            Discover developers whose skills match your requirements.
          </p>
        </Link>

        <Link
          to="/reviews"
          className="card p-5 transition hover:-translate-y-1"
        >
          <Award className="mb-3 text-emerald-700" size={24} />
          <h3 className="font-black">Review work</h3>
          <p className="mt-2 text-sm text-slate-500">
            Review completed work and manage feedback.
          </p>
        </Link>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black tracking-[.15em] text-slate-400">
              YOUR WORKSPACE
            </div>
            <h2 className="mt-1 text-xl font-black">
              Your recent projects
            </h2>
          </div>

          <Link to="/projects" className="text-xs font-bold text-emerald-700">
            View all →
          </Link>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {d.recentProjects.length > 0 ? (
            d.recentProjects.map(p => (
              <ProjectLink key={p.id} project={p} />
            ))
          ) : (
            <div className="card p-6 text-sm text-slate-500">
              You haven't posted any projects yet.
            </div>
          )}
        </div>
      </div>

      <div className="card mt-6 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Activity size={18} className="text-emerald-600" />
          <h2 className="text-lg font-black">
            Project activity
          </h2>
        </div>

        <div className="space-y-3">
          {d.activity.slice(0, 5).map((item, i) => (
            <div
              key={i}
              className="flex gap-3 rounded-xl bg-slate-50 p-3"
            >
              <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
                <FileCheck2 size={15} />
              </div>

              <p className="text-sm font-semibold text-slate-700">
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}


// DEVELOPER DASHBOARD
function DeveloperDashboard({ d }) {
  return (
    <>
      {/* Find Work top button removed */}
      <Heading
        eyebrow="DEVELOPER WORKSPACE"
        title="Find work worth your craft."
        copy="Discover relevant opportunities, manage your proposals, and grow your freelance career."
      />

      {/* Developer statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Available projects"
          value={d.stats.eligibleProjects ?? 0}
          delta="All currently open projects"
          Icon={FolderKanban}
        />

        <Stat
          label="My proposals"
          value={d.stats.openBids ?? 0}
          delta="Proposals submitted"
          Icon={FileCheck2}
        />

        <Stat
          label="Average relevance"
          value={`${d.stats.averageRelevance ?? 0}%`}
          delta="Skill matching score"
          Icon={Gauge}
        />

        <Stat
          label="Win rate"
          value={`${d.stats.winRate ?? 0}%`}
          delta="Proposal success rate"
          Icon={Award}
        />
      </div>

      {/* Developer quick actions */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Link
          to="/projects"
          className="card p-5 transition hover:-translate-y-1"
        >
          <BriefcaseBusiness className="mb-3 text-emerald-700" size={24} />
          <h3 className="font-black">Explore projects</h3>
          <p className="mt-2 text-sm text-slate-500">
            Browse opportunities that match your technical skills.
          </p>
        </Link>

        <Link
          to="/bids"
          className="card p-5 transition hover:-translate-y-1"
        >
          <FileCheck2 className="mb-3 text-emerald-700" size={24} />
          <h3 className="font-black">My proposals</h3>
          <p className="mt-2 text-sm text-slate-500">
            Track your submitted proposals and their status.
          </p>
        </Link>

        <Link
          to="/reviews"
          className="card p-5 transition hover:-translate-y-1"
        >
          <Award className="mb-3 text-emerald-700" size={24} />
          <h3 className="font-black">My reputation</h3>
          <p className="mt-2 text-sm text-slate-500">
            Check your reviews and professional performance.
          </p>
        </Link>
      </div>

      {/* All available projects returned by backend */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black tracking-[.15em] text-slate-400">
              AVAILABLE OPPORTUNITIES
            </div>

            <h2 className="mt-1 text-xl font-black">
              All available projects
            </h2>
          </div>

          <Link
            to="/projects"
            className="text-xs font-bold text-emerald-700"
          >
            View all →
          </Link>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {d.recentProjects.length > 0 ? (
            d.recentProjects.map(p => (
              <ProjectLink key={p.id} project={p} />
            ))
          ) : (
            <div className="card p-6 text-sm text-slate-500">
              No open projects are available right now.
            </div>
          )}
        </div>
      </div>

      {/* Marketplace activity */}
      <div className="card mt-6 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Clock size={18} className="text-emerald-600" />
          <h2 className="text-lg font-black">
            Marketplace updates
          </h2>
        </div>

        <div className="space-y-3">
          {d.activity.slice(0, 5).map((item, i) => (
            <div
              key={i}
              className="flex gap-3 rounded-xl bg-slate-50 p-3"
            >
              <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
                <Activity size={15} />
              </div>

              <p className="text-sm font-semibold text-slate-700">
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}


// MAIN DASHBOARD
export default function Dashboard() {
  const { role } = useApp();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard', role],

    queryFn: async () => {
      const response = await api.get('/dashboard');
      return response.data;
    },

    refetchInterval: 10000,
    refetchOnWindowFocus: true
  });

  if (isLoading) {
    return (
      <div className="card p-8 text-center text-slate-500">
        Loading your dashboard...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="card p-8 text-center text-red-600">
        Unable to load dashboard data. Please try again.
      </div>
    );
  }

  const d = {
    stats: {},
    chartData: [],
    recentProjects: [],
    activity: [],
    ...data
  };

  return role === 'Client' ? (
    <ClientDashboard d={d} />
  ) : (
    <DeveloperDashboard d={d} />
  );
}
