interface props {
    email: string;
    password: string;
    setEmail: (newEmail: string) => void;
    setPassword: (newPassword: string) => void;
    isLoading: boolean;
}


export default function EmailPasswordForm({email, password, setEmail, setPassword, isLoading}: props) {

    return (<div className="space-y-4">

        <div className="space-y-1.5">
            <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
                Email address
            </label>
            <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
        </div>

        <div className="space-y-1.5">
            <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
                Password
            </label>
            <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
        </div>
    </div>);
}