
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Zap,
  Mail,
  LockKeyhole,
  BriefcaseBusiness,
  Code2,
  Eye,
  EyeOff,
} from 'lucide-react'

function Login() {
  const navigate = useNavigate()

  const [role, setRole] = useState('client')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = (e) => {
    e.preventDefault()

    if (role === 'client') {
      navigate('/client-dashboard')
    } else {
      navigate('/developer-dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-[#142D27] flex items-center justify-center p-5">

      <div className="w-full max-w-md bg-[#FFFEFA] rounded-2xl p-8 sm:p-10 shadow-2xl">

        {/* Logo and Brand */}
        <div className="flex items-center gap-3 mb-9">
          <div className="bg-[#198467] text-white p-3 rounded-xl">
            <Zap size={25} fill="white" />
          </div>

          <h1 className="text-2xl font-bold text-[#172536]">
            SkillSync AI
          </h1>
        </div>

        {/* Welcome Heading */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-[#172536]">
            Welcome back
          </h2>
        </div>

        <form onSubmit={handleLogin}>

          {/* Email */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-[#34423D] mb-2">
              Email
            </label>

            <div className="flex items-center border border-[#DDDAD2] rounded-xl px-4 focus-within:border-[#198467] focus-within:ring-2 focus-within:ring-[#198467]/10 transition">
              <Mail size={19} className="text-gray-400" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full p-4 outline-none bg-transparent text-[#172536]"
              />
            </div>
          </div>

          {/* Password */}
          <div className="mb-3">
            <label className="block text-sm font-semibold text-[#34423D] mb-2">
              Password
            </label>

            <div className="flex items-center border border-[#DDDAD2] rounded-xl px-4 focus-within:border-[#198467] focus-within:ring-2 focus-within:ring-[#198467]/10 transition">
              <LockKeyhole size={19} className="text-gray-400" />

              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full p-4 outline-none bg-transparent text-[#172536]"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-[#198467]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end mb-7">
            <button
              type="button"
              className="text-sm font-semibold text-[#198467] hover:underline"
            >
              Forgot Password?
            </button>
          </div>

          {/* Role Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-[#34423D] mb-3">
              Login as
            </label>

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => setRole('client')}
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-semibold border transition ${
                  role === 'client'
                    ? 'bg-[#198467] text-white border-[#198467]'
                    : 'bg-[#F1EEE8] text-[#34423D] border-[#DDDAD2] hover:border-[#198467]'
                }`}
              >
                <BriefcaseBusiness size={19} />
                Client
              </button>

              <button
                type="button"
                onClick={() => setRole('developer')}
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-semibold border transition ${
                  role === 'developer'
                    ? 'bg-[#198467] text-white border-[#198467]'
                    : 'bg-[#F1EEE8] text-[#34423D] border-[#DDDAD2] hover:border-[#198467]'
                }`}
              >
                <Code2 size={19} />
                Developer
              </button>

            </div>
          </div>

          {/* Sign In */}
          <button
            type="submit"
            className="w-full bg-[#198467] hover:bg-[#146D55] text-white font-bold py-4 rounded-xl transition shadow-md"
          >
            Sign In
          </button>

        </form>
      </div>
    </div>
  )
}

export default Login
