// import React, { useState } from 'react'
// import { useNavigate } from 'react-router-dom'

// export default function Login() {
//   const [user, setUser] = useState('')
//   const [pass, setPass] = useState('')
//   const nav = useNavigate()

//   function handle() {
//     if (user === 'admin' && pass === '1234') {
//       localStorage.setItem('pos_user', 'admin')
//       nav('/')
//     } else {
//       alert('Invalid credentials. Demo: admin / 1234')
//     }
//   }

//   return (
//     <div className="max-w-md mx-auto mt-8 card">
//       <h2 className="text-2xl font-bold mb-4 text-center">POS System</h2>
//       <label className="block text-sm">Username</label>
//       <input value={user} onChange={e=>setUser(e.target.value)} className="w-full border rounded px-3 py-2 mb-3" placeholder="Enter username" />
//       <label className="block text-sm">Password</label>
//       <input value={pass} onChange={e=>setPass(e.target.value)} type="password" className="w-full border rounded px-3 py-2 mb-4" placeholder="Enter password" />
//       <button onClick={handle} className="w-full bg-blue-600 text-white py-2 rounded">Sign In</button>
//       <div className="mt-4 text-sm text-center text-slate-500">Demo Credentials: Username: admin | Password: 1234</div>
//     </div>
//   )
// }
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogIn, User, Lock, Eye, EyeOff, ShoppingBag } from 'lucide-react'

export default function Login() {
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const nav = useNavigate()

  useEffect(() => {
    // Check for saved credentials
    const savedUser = localStorage.getItem('remembered_user')
    if (savedUser) {
      setUser(savedUser)
      setRememberMe(true)
    }
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      if (user === 'admin' && pass === '1234') {
        localStorage.setItem('pos_user', 'admin')
        if (rememberMe) {
          localStorage.setItem('remembered_user', user)
        } else {
          localStorage.removeItem('remembered_user')
        }
        nav('/')
      } else {
        alert('Invalid credentials. Demo: admin / 1234')
      }
      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 h-screen flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-6xl w-full flex flex-col lg:flex-row animate-fadeIn">
          
          {/* Left Side - Image with Overlay */}
          <div className="lg:w-1/2 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/90 to-purple-600/90 z-10 mix-blend-multiply" />
            
            {/* Store Image */}
            <img 
              src="/Store.jpg" 
              alt="Store" 
              className="w-full h-full object-cover lg:absolute lg:inset-0 group-hover:scale-110 transition-transform duration-700"
            />
            
            {/* Content Overlay */}
            <div className="relative z-20 p-8 lg:p-12 h-full flex flex-col justify-between text-white">
              <div>
                <div className="flex items-center gap-2 mb-8">
                  <div className="bg-white/20 backdrop-blur-sm p-3 rounded-2xl">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <span className="text-2xl font-bold">POS System</span>
                </div>
                
                <div className="space-y-4">
                  <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
                    Manage Your Store
                    <span className="block text-blue-200">Efficiently</span>
                  </h1>
                  
                  <p className="text-white/80 text-lg max-w-md">
                    Complete point of sale solution for your business. Track sales, manage inventory, and grow your revenue.
                  </p>
                </div>
              </div>
              
              {/* Features List */}
              <div className="space-y-4 mt-8 lg:mt-0">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-white/90">Real-time inventory tracking</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-white/90">Sales reports & analytics</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-white/90">Multi-platform support</span>
                </div>
              </div>
              
              {/* Decorative Elements */}
              <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute top-0 left-0 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl" />
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="lg:w-1/2 p-8 lg:p-12 flex items-center justify-center">
            <div className="w-full max-w-md">
              {/* Logo for mobile */}
              <div className="lg:hidden flex items-center gap-2 mb-8">
                <div className="bg-blue-600 p-2 rounded-xl">
                  <ShoppingBag className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-800">POS System</span>
              </div>

              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back</h2>
                <p className="text-gray-600">Sign in to access your dashboard</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Username Field */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">
                    Username
                  </label>
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
                      <User className="w-5 h-5" />
                    </div>
                    <input
                      type="text"
                      value={user}
                      onChange={(e) => setUser(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50/50 focus:bg-white"
                      placeholder="Enter username"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
                      <Lock className="w-5 h-5" />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={pass}
                      onChange={(e) => setPass(e.target.value)}
                      className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50/50 focus:bg-white"
                      placeholder="Enter password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                    />
                    <span className="text-sm text-gray-600">Remember me</span>
                  </label>
                  <button
                    type="button"
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium hover:underline transition-all"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* Sign In Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl font-medium hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Signing in...
                    </>
                  ) : (
                    <>
                      <LogIn className="w-5 h-5" />
                      Sign In
                    </>
                  )}
                </button>

                {/* Demo Credentials */}
                <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-sm text-gray-600 mb-2 flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs font-semibold">DEMO</span>
                    Use these credentials to test:
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4 text-gray-500" />
                      <code className="bg-white px-2 py-1 rounded border border-blue-200 text-blue-600 font-mono">admin</code>
                    </div>
                    <div className="flex items-center gap-1">
                      <Lock className="w-4 h-4 text-gray-500" />
                      <code className="bg-white px-2 py-1 rounded border border-blue-200 text-blue-600 font-mono">1234</code>
                    </div>
                  </div>
                </div>
              </form>

              {/* Footer */}
              {/* <p className="mt-8 text-xs text-center text-gray-500">
                © 2024 POS System. All rights reserved.
              </p> */}
              <p className="mt-2 text-xs text-center text-gray-500">
                Powered by SYCS - 076 8555 717
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  )
}