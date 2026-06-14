import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { Eye, EyeOff, LogIn, AlertCircle, GraduationCap, Building2, UserCog, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

type FormErrors = {
  username?: string;
  password?: string;
};

const testAccounts = [
  { role: '系统管理员', username: 'admin1', password: '123456', icon: UserCog, color: 'text-purple-400' },
  { role: '宿舍管理员', username: 'dormadmin1', password: '123456', icon: Building2, color: 'text-blue-400' },
  { role: '辅导员', username: 'counselor1', password: '123456', icon: Users, color: 'text-green-400' },
  { role: '学生', username: 'student1', password: '123456', icon: GraduationCap, color: 'text-orange-400' },
];

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<number | null>(null);

  const { login, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!username.trim()) {
      newErrors.username = '请输入用户名';
    }

    if (!password) {
      newErrors.password = '请输入密码';
    } else if (password.length < 6) {
      newErrors.password = '密码长度至少6位';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const success = await login(username.trim(), password);

      if (success) {
        navigate(from, { replace: true });
      } else {
        setLoginError('用户名或密码错误，请重试');
      }
    } catch (error) {
      setLoginError('登录失败，请稍后重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccountClick = async (index: number) => {
    const account = testAccounts[index];
    setUsername(account.username);
    setPassword(account.password);
    setSelectedAccount(index);
    setErrors({});
    setLoginError('');

    setIsLoading(true);
    try {
      const success = await login(account.username, account.password);
      if (success) {
        navigate(from, { replace: true });
      } else {
        setLoginError('用户名或密码错误，请重试');
      }
    } catch (error) {
      setLoginError('登录失败，请稍后重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=1920&h=1080')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-br from-primary-900/80 via-primary-800/60 to-primary-950/90" />

      <div className="absolute top-20 left-20 w-72 h-72 bg-primary-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center">
        <div className="hidden lg:block text-white space-y-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-primary-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">智慧校园宿舍管理系统</h1>
              <p className="text-primary-200 text-sm">Smart Campus Dormitory Management</p>
            </div>
          </div>

          <h2 className="text-4xl font-bold leading-tight">
            让宿舍管理
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-300 to-primary-500">
              更智能、更高效
            </span>
          </h2>

          <p className="text-primary-200 text-lg leading-relaxed">
            集成宿舍分配、入住登记、报修服务、查寝管理、水电计费、毕业退宿等功能于一体，
            为校园宿舍管理提供全方位数字化解决方案。
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4">
            {[
              { label: '宿舍分配', value: '智能匹配' },
              { label: '报修服务', value: '快速响应' },
              { label: '查寝管理', value: '智能考勤' },
              { label: '水电计费', value: '自动核算' },
            ].map((item, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-primary-300 text-sm">{item.label}</p>
                <p className="text-xl font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 space-y-6">
          <div className="lg:hidden flex items-center gap-3 justify-center mb-4">
            <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">宿舍管理系统</h1>
              <p className="text-gray-500 text-xs">欢迎登录</p>
            </div>
          </div>

          <div className="text-center lg:text-left">
            <h2 className="text-2xl font-bold text-gray-800">欢迎回来</h2>
            <p className="text-gray-500 mt-1">请登录您的账户</p>
          </div>

          {loginError && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                用户名
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errors.username) setErrors({ ...errors, username: undefined });
                  if (loginError) setLoginError('');
                  setSelectedAccount(null);
                }}
                placeholder="请输入用户名或学号"
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 transition-all duration-200',
                  'focus:outline-none focus:ring-2 focus:ring-primary-500/20',
                  errors.username
                    ? 'border-red-300 focus:border-red-500 bg-red-50'
                    : 'border-gray-200 focus:border-primary-500 bg-gray-50 focus:bg-white'
                )}
              />
              {errors.username && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.username}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                密码
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                    if (loginError) setLoginError('');
                    setSelectedAccount(null);
                  }}
                  placeholder="请输入密码"
                  className={cn(
                    'w-full px-4 py-3 pr-12 rounded-xl border-2 transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-primary-500/20',
                    errors.password
                      ? 'border-red-300 focus:border-red-500 bg-red-50'
                      : 'border-gray-200 focus:border-primary-500 bg-gray-50 focus:bg-white'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                />
                <span className="text-gray-600">记住我</span>
              </label>
              <a href="#" className="text-primary-600 hover:text-primary-700 font-medium">
                忘记密码?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                'w-full py-3.5 rounded-xl font-semibold text-white transition-all duration-200',
                'bg-gradient-to-r from-primary-600 to-primary-500',
                'hover:from-primary-700 hover:to-primary-600',
                'shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40',
                'active:scale-[0.98]',
                'disabled:opacity-70 disabled:cursor-not-allowed',
                'flex items-center justify-center gap-2'
              )}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  登录中...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  登 录
                </>
              )}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-white text-sm text-gray-500">
                测试账号
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {testAccounts.map((account, index) => {
              const Icon = account.icon;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleAccountClick(index)}
                  className={cn(
                    'p-3 rounded-xl border-2 transition-all duration-200 text-left',
                    'hover:border-primary-300 hover:bg-primary-50',
                    selectedAccount === index
                      ? 'border-primary-500 bg-primary-50 shadow-md shadow-primary-500/10'
                      : 'border-gray-200 bg-gray-50'
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={cn('w-4 h-4', account.color)} />
                    <span className="text-sm font-medium text-gray-700">
                      {account.role}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    账号: {account.username}
                  </p>
                </button>
              );
            })}
          </div>

          <p className="text-center text-xs text-gray-400 pt-2">
            登录即表示您同意我们的
            <a href="#" className="text-primary-500 hover:text-primary-600">
              服务条款
            </a>
            和
            <a href="#" className="text-primary-500 hover:text-primary-600 ml-1">
              隐私政策
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
