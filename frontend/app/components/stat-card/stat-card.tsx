interface props {
    title: string;
    value: string;
}


export default function StatCard({title, value}: props) {
    return (
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xl shadow-slate-200/40">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                              {title}
                            </span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{value} </p>
        </div>
    );
}