/** Small illustrative previews for each service (pure markup, light theme). */
export function Preview({ kind }: { kind: string }) {
  switch (kind) {
    case "web":
      return (
        <div className="w-full overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <div className="flex gap-1.5 border-b border-line px-3 py-2"><i className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]" /><i className="h-2.5 w-2.5 rounded-full bg-[#ffd166]" /><i className="h-2.5 w-2.5 rounded-full bg-[#06d6a0]" /></div>
          <div className="p-4">
            <div className="rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 p-4 text-white"><b className="font-display text-lg">Panadería La Espiga</b><p className="text-sm opacity-90">Pide en línea y recoge sin fila</p><span className="mt-3 inline-block rounded-lg bg-white px-3 py-1 text-xs font-bold text-orange-600">Hacer pedido</span></div>
            <div className="mt-3 grid grid-cols-3 gap-2">{["#fde68a", "#fecaca", "#ddd6fe"].map(c => <div key={c} className="h-14 rounded-lg" style={{ background: c }} />)}</div>
          </div>
        </div>
      );
    case "barber":
      return (
        <div className="w-full rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 p-5 text-white shadow-sm">
          <div className="text-xs font-semibold opacity-85">Tarjeta de fidelidad</div>
          <b className="font-display text-xl">Dylan Barbershop</b>
          <div className="mt-4 grid grid-cols-5 gap-2">{Array.from({ length: 10 }).map((_, i) => <div key={i} className={`grid aspect-square place-items-center rounded-full ${i < 7 ? "bg-white" : "bg-white/35"}`}>{i < 7 && <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />}</div>)}</div>
          <div className="mt-3 text-sm font-semibold">7/10 · faltan 3 para el corte gratis</div>
        </div>
      );
    case "salon":
      return (
        <div className="grid w-full grid-cols-3 gap-2 rounded-2xl border border-line bg-white p-4 shadow-sm">
          {[["Ana", "bg-pink-500", [0, 2]], ["Carla", "bg-fuchsia-500", [1]], ["Luisa", "bg-orange-500", [0, 1]]].map(([n, c, s]) => (
            <div key={n as string}><div className="mb-2 text-sm font-bold">{n as string}</div>
              {[0, 1, 2].map(r => <div key={r} className={`mb-2 h-10 rounded-lg ${(s as number[]).includes(r) ? `${c} ` : "bg-paper"}`} />)}
            </div>
          ))}
        </div>
      );
    case "loan":
      return (
        <div className="w-full space-y-2.5 rounded-2xl border border-line bg-white p-4 shadow-sm">
          {[["Ramón P.", 50, 0], ["Pedro M.", 30, 1], ["Yolanda C.", 83, 0]].map(([n, p, late]) => (
            <div key={n as string} className={`rounded-xl p-3 ${late ? "bg-red-50" : "bg-paper"}`}>
              <div className="flex justify-between text-sm font-bold"><span>{n as string}</span><span className={late ? "text-red-600" : "text-emerald-600"}>{late ? "Atrasado" : "Al día"}</span></div>
              <div className="mt-2 h-1.5 rounded-full bg-white"><div className={`h-full rounded-full ${late ? "bg-red-400" : "bg-emerald-500"}`} style={{ width: `${p}%` }} /></div>
            </div>
          ))}
        </div>
      );
    case "ai":
      return (
        <div className="wa-bg w-full space-y-2 rounded-2xl p-4 shadow-sm">
          <div className="max-w-[75%] rounded-xl rounded-tl-sm bg-white px-3 py-2 text-sm">¿Tienen cita mañana?</div>
          <div className="ml-auto max-w-[80%] rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-sm">Sí, te reservé a las 10:00 AM ✅</div>
          <div className="max-w-[75%] rounded-xl rounded-tl-sm bg-white px-3 py-2 text-sm">¡Gracias!</div>
        </div>
      );
    default:
      return (
        <div className="w-full rounded-2xl border border-line bg-white p-5 shadow-sm">
          <b className="font-display text-lg">Factura e-CF</b>
          {[["2 × Corte", "1,000"], ["1 × Tratamiento", "1,500"]].map(([a, b]) => <div key={a} className="flex justify-between border-b border-dashed border-line py-2 text-sm"><span>{a}</span><b>RD$ {b}</b></div>)}
          <div className="mt-2 flex justify-between font-display text-lg font-bold"><span>Total</span><span>RD$ 2,950</span></div>
          <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">✓ e-CF aceptado</div>
        </div>
      );
  }
}
